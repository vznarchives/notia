# 3D Spider Cursor Follower (silk-spider-cursor)

- Source page: https://21st.dev/@kedhareswer/components/silk-spider-cursor
- Author: Kedhareswer Naidu (https://21st.dev/@kedhareswer)
- License: MIT (component). Spider model by iRahulRajput (Sketchfab), CC BY 4.0 - keep the credit.
- Tags: Cursor, Interactive, Animated, WebGL, 3D
- npm dependency: three

A jumping spider walks after your pointer on real IK legs, spins Verlet silk webs that stick to elements you mark with `data-silk-anchor`, turns to face you when you stop, falls asleep, and hunts flies caught in its web. Press DEL to sweep the webs. three.js, one rAF loop, reduced-motion aware.

## Files in this folder
- silk-spider-cursor.demo.tsx: the demo ("Usage.tsx" on 21st.dev), imports `@/components/ui/silk-spider-cursor`.
- silk-spider-cursor.preview.html: self-contained built preview (open in a browser; includes three.js and the model).
- NOT included: the component's own source (silk-spider-cursor.tsx). 21st.dev only shows it to logged-in free accounts, or via
  `npx shadcn@latest add "https://21st.dev/r/kedhareswer/silk-spider-cursor?api_key=$API_KEY_21ST"` (key from https://21st.dev/mcp).
