"""Local storage for the current desktop user."""

import ctypes
import json
import os
import stat
import tempfile
from contextlib import contextmanager
from pathlib import Path


class Rejected(ValueError):
    """Only fixed error codes may cross the command boundary."""


def require(condition, code="invalid_request"):
    if not condition:
        raise Rejected(code)


def encode(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()


def check_path(path):
    require(path.is_absolute() and ".." not in path.parts, "unsafe_path")
    if os.name == "nt":
        require(len(path.drive) == 2 and ":" not in str(path)[2:], "unsafe_path")
        reserved = os.path.isreserved(path) if hasattr(os.path, "isreserved") else path.is_reserved()
        require(not reserved and ctypes.windll.kernel32.GetDriveTypeW(path.anchor)
                in (2, 3, 5, 6), "unsafe_path")
    for item in (*reversed(path.parents), path):
        info = item.lstat()
        require(not stat.S_ISLNK(info.st_mode), "unsafe_path")
        if os.name == "nt":
            require(not info.st_file_attributes & stat.FILE_ATTRIBUTE_REPARSE_POINT, "unsafe_path")
    return info


def check_file(path, private=False):
    info = check_path(path)
    require(stat.S_ISREG(info.st_mode) and info.st_nlink == 1, "unsafe_path")
    if private and os.name == "posix":
        require(info.st_uid == os.getuid() and not info.st_mode & 0o077, "unsafe_permissions")
    return info


def owner_only(folder):
    # The PDF and calendar must be readable by the user's viewer.
    adv = ctypes.windll.advapi32
    descriptor = ctypes.c_void_p()
    require(adv.ConvertStringSecurityDescriptorToSecurityDescriptorW(
        "D:P(A;OICI;FA;;;OW)", 1, ctypes.byref(descriptor), None), "unsafe_permissions")
    try:
        require(adv.SetFileSecurityW(str(folder), 0x80000004, descriptor), "unsafe_permissions")
    finally:
        ctypes.windll.kernel32.LocalFree(descriptor)


def protect(data, decrypt=False):
    if os.name != "nt":
        return data

    class Blob(ctypes.Structure):
        _fields_ = [("size", ctypes.c_uint32), ("data", ctypes.c_void_p)]

    source = ctypes.create_string_buffer(data)
    plain = Blob(len(data), ctypes.addressof(source))
    output = Blob()
    api = ctypes.windll.crypt32
    action = api.CryptUnprotectData if decrypt else api.CryptProtectData
    # Current user only, no prompts. Never fall back to plain state on error.
    require(action(ctypes.byref(plain), None, None, None, None, 1, ctypes.byref(output)),
            "private_storage_failed")
    try:
        return ctypes.string_at(output.data, output.size)
    finally:
        ctypes.windll.kernel32.LocalFree(ctypes.c_void_p(output.data))


def private_folder():
    home = Path.home()
    check_path(home)
    folder = home / ".esignal-bg"
    plugin = Path(__file__).resolve().parents[3]
    require(plugin not in folder.parents and not any(
        (ancestor / ".git").exists() for ancestor in folder.parents), "unsafe_path")
    folder.mkdir(mode=0o700, exist_ok=True)
    info = check_path(folder)
    require(stat.S_ISDIR(info.st_mode), "unsafe_path")
    if os.name == "nt":
        owner_only(folder)
    else:
        require(os.name == "posix" and info.st_uid == os.getuid() and
                not info.st_mode & 0o077, "unsafe_permissions")
    return folder


def write_private(path, data):
    if os.path.lexists(path):
        check_file(path, private=True)
    fd, temp = tempfile.mkstemp(dir=path.parent, prefix=".write-")
    try:
        with os.fdopen(fd, "wb") as stream:
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temp, path)
        if os.name == "posix":
            directory = os.open(path.parent, os.O_RDONLY)
            try:
                os.fsync(directory)
            finally:
                os.close(directory)
    finally:
        Path(temp).unlink(missing_ok=True)


def remove_private(path):
    if os.path.lexists(path):
        check_file(path, private=True)
        path.unlink()


@contextmanager
def locked_store():
    folder = private_folder()
    lock = folder / "sync.lock"
    if os.path.lexists(lock):
        check_file(lock, private=True)
    flags = os.O_RDWR | os.O_CREAT | getattr(os, "O_NOFOLLOW", 0)
    # Hold the lock through atomic replacement, including the first claim.
    with os.fdopen(os.open(lock, flags, 0o600), "r+b") as stream:
        if os.name == "nt":
            import msvcrt
            msvcrt.locking(stream.fileno(), msvcrt.LK_LOCK, 1)
        else:
            import fcntl
            fcntl.flock(stream, fcntl.LOCK_EX)
        path = folder / "records"
        previous = None
        state = {"cases": {}, "profile": {}}
        if os.path.lexists(path):
            check_file(path, private=True)
            previous = protect(path.read_bytes(), decrypt=True)
            state = json.loads(previous)
            require(set(state) == {"cases", "profile"} and
                    all(isinstance(obj, dict) for obj in state.values()), "invalid_store")
        exports = {}
        yield folder, state, exports
        current = encode(state)
        if current != previous:
            write_private(path, protect(current))
        # A readable PDF must have a durable record for expiry and deletion first.
        for destination, contents in exports.items():
            write_private(destination, contents)
