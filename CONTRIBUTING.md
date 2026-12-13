# Suggest a change

1. Fork the repository. Work on a new branch in your fork.
2. Keep the change small. Write the instructions and commit messages in plain English.
3. If you change how to file a report, link to the public page of the authority. Give the date you checked it and say which town or district it covers.
4. Test with made-up examples. Never file a test report. Leave real names, addresses, case numbers, photos and screenshots out of issues, logs and pull requests.
5. Explain the problem, your change and what you checked in a pull request to `main`.

Anyone can suggest a change. @DYanis reviews contributions. If you change the code after approval, please ask for a fresh review.

Each report must still go to one verified recipient. Show the full draft and ask the sender for approval just before sending. Never make a test depend on a real account or an external submission.

See the [review guide](REVIEWING.md) for examples and the [Codex rules](AGENTS.md) for checks specific to this project. These files do not turn on automatic reviews.

## Run the checks

Use a private Python 3.12 environment. From the project root, run these commands.

```sh
python -m pip install -r requirements-dev.txt
python -B -m unittest discover -s tests -v
python -B tools/package.py
```

The last command builds two ZIP files under `dist/`. The OpenAI ZIP adds the required public server authentication setting. The portable source uses the standard transport fields. For a directory submission, check the deployed recording in a fresh browser first. Pass the verified link with `--demo-url` when you build the ZIP. Test installers with a separate user profile. Check [the web guide](web/README.md) for the Node.js checks.

The [Claude directory edition](plugins/claude-directory) has its own version and no scripts. Keep its display name, two agents, MCP settings and swallow icon in sync with [the full plugin](plugins/esignal-bg). Point the manifest to `./.claude-plugin/icon.png`.

Keep the seven topic instructions the same in both editions. In directory skills, refer to the public connector without its web address. Keep each official link's label in the skill and put the link under [Official sources](plugins/claude-directory/README.md#official-sources). Keep local links between skills. The tests compare both editions. Review contacts, follow-up, approval and filing separately.

Check both languages after a guide change. Update the matching topic skill, the website topic and tests together. Keep the examples short and put the link to the public source next to the relevant guidance.
