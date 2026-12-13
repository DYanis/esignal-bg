export const swallow = `<svg class="brand-bird" width="72" height="72" viewBox="0 0 1254 1254" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="bird-green" gradientUnits="userSpaceOnUse" x1="475" y1="476" x2="387" y2="589">
      <stop stop-color="#002c13"/>
      <stop offset=".25" stop-color="#03481d"/>
      <stop offset=".66" stop-color="#066b2e"/>
      <stop offset="1" stop-color="#09803c"/>
    </linearGradient>
    <linearGradient id="bird-greenShade" gradientUnits="userSpaceOnUse" x1="340" y1="565" x2="644" y2="619">
      <stop stop-color="#022708" stop-opacity="0"/>
      <stop offset=".51" stop-color="#012c0e" stop-opacity=".05"/>
      <stop offset="1" stop-color="#041d12" stop-opacity=".47"/>
    </linearGradient>
    <linearGradient id="bird-tailShadow" gradientUnits="userSpaceOnUse" x1="447" y1="881" x2="392" y2="843">
      <stop stop-color="#b6aea4"/>
      <stop offset=".23" stop-color="#d7d0cb"/>
      <stop offset=".64" stop-color="#ede7e3"/>
      <stop offset="1" stop-color="#f8f6f3"/>
    </linearGradient>
    <linearGradient id="bird-red" gradientUnits="userSpaceOnUse" x1="394" y1="849" x2="405" y2="887">
      <stop stop-color="#770600"/>
      <stop offset=".24" stop-color="#ac0802"/>
      <stop offset=".76" stop-color="#e5190b"/>
      <stop offset="1" stop-color="#fa2710"/>
    </linearGradient>
    <linearGradient id="bird-breast" gradientUnits="userSpaceOnUse" x1="655" y1="623" x2="569" y2="737">
      <stop stop-color="#827769"/>
      <stop offset=".23" stop-color="#b2a89c"/>
      <stop offset=".53" stop-color="#dcd5cf"/>
      <stop offset="1" stop-color="#f3efeb"/>
    </linearGradient>
    <linearGradient id="bird-beakFold" gradientUnits="userSpaceOnUse" x1="991" y1="456" x2="1038" y2="487">
      <stop stop-color="#74685b"/>
      <stop offset=".63" stop-color="#c5bdb4"/>
      <stop offset="1" stop-color="#ede9e5"/>
    </linearGradient>
    <linearGradient id="bird-head" gradientUnits="userSpaceOnUse" x1="857" y1="559" x2="1012" y2="376">
      <stop stop-color="#f5f0eb"/>
      <stop offset=".4" stop-color="#ebe6e2"/>
      <stop offset=".62" stop-color="#efebe8"/>
      <stop offset=".65" stop-color="#f9f6f3"/>
      <stop offset="1" stop-color="#fffdfb"/>
    </linearGradient>
    <linearGradient id="bird-front" gradientUnits="userSpaceOnUse" x1="756" y1="690" x2="885" y2="552">
      <stop stop-color="#b2a89c"/>
      <stop offset=".35" stop-color="#e7e2dd"/>
      <stop offset=".76" stop-color="#f1edea"/>
      <stop offset=".96" stop-color="#f2eeeb"/>
      <stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <linearGradient id="bird-wing" gradientUnits="userSpaceOnUse" x1="546" y1="286" x2="453" y2="555">
      <stop stop-color="#dfd8d1"/>
      <stop offset=".2" stop-color="#e9e3de"/>
      <stop offset=".67" stop-color="#f3efeb"/>
      <stop offset="1" stop-color="#faf8f6"/>
    </linearGradient>
    <linearGradient id="bird-crease" gradientUnits="userSpaceOnUse" x1="544" y1="548" x2="759" y2="478">
      <stop stop-color="#766259" stop-opacity="0"/>
      <stop offset=".61" stop-color="#6b5b4e" stop-opacity=".07"/>
      <stop offset=".91" stop-color="#604e39" stop-opacity=".29"/>
      <stop offset="1" stop-color="#483423" stop-opacity=".53"/>
    </linearGradient>
    <path id="bird-innerWing" d="M94 161L395 570Q399 579 406 581L614 654L744 591L630 424Z"/>
    <path id="bird-wingFace" d="M94 161C235 203 501 289 658 353Q668 357 674 365C730 465 777 594 814 755C617 601 253 314 94 161Z"/>
    <path id="bird-body" d="M642 617L678 520L804 501L940 396Q963 380 1024 386L1142 398C1092 422 1047 447 1025 476Q981 536 944 629Q900 681 822 751C815 757 811 758 800 764C584 873 349 1017 202 1130L370 915L384 888L309 877L122 931L576 707Z"/>
    <clipPath id="bird-paper"><use href="#bird-body"/></clipPath>
  </defs>
  <g class="flight">
    <g class="far-wing">
      <use href="#bird-innerWing" fill="url(#bird-green)"/>
      <use href="#bird-innerWing" fill="url(#bird-greenShade)"/>
    </g>
    <use href="#bird-body" fill="#eee9e5" stroke="#ada9a4" stroke-width="2"/>
    <g clip-path="url(#bird-paper)">
      <path d="M121 931L578 705L644 812L273 1086L202 1131L379 901L384 888L310 877Z" fill="url(#bird-tailShadow)"/>
      <path d="M306 877L486 831L384 888Z" fill="url(#bird-red)"/>
      <path d="M96 938L597 690L496 829L310 877Z" fill="url(#bird-tailShadow)"/>
      <path d="M641 616L816 752L845 794L200 1132C382 946 504 806 641 616Z" fill="url(#bird-breast)"/>
      <path d="M201 1131L642 617L577 704L485 832Z" fill="#fff" opacity=".53"/>
      <path d="M928 641L965 405L1155 398Z" fill="url(#bird-beakFold)"/>
      <path d="M775 521L951 368L1158 395L1000 451L944 629Z" fill="url(#bird-head)"/>
      <path d="M678 505L804 501L944 629L822 767L773 718Z" fill="url(#bird-front)"/>
      <path d="M713 496L944 629L803 499Z" fill="#fff" opacity=".83"/>
    </g>
    <g class="near-wing">
      <path d="M666 358Q730 429 804 501L811 755L695 581Z" fill="url(#bird-front)"/>
      <use href="#bird-wingFace" fill="url(#bird-wing)" stroke="#d8d1c9" stroke-width="2"/>
      <use href="#bird-wingFace" fill="url(#bird-crease)"/>
    </g>
  </g>
</svg>`
