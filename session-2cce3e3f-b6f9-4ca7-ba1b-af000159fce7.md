# AAA mobile app UI/UX plan

**Session ID:** ses_d6d37cd3cffeIpC9vippnYYoDo
**Created:** 12/20/2026, 12:58:43 PM
**Updated:** 12/20/2026, 1:06:35 PM

---

## User

@expo-ui @UI Designer @expo-native-ui @UX Researcher 

Plan out UI/UX design of the app, it should be user-friendly, AAA quality.

Look up best design principles and look up on internet and similiar sites and modern top mobile apps of the year and big companies

---

## Assistant

_Thinking:_

The user wants a plan for UI/UX design of their app (hesabak — likely a Persian/Arabic accounting app). They invoked @expo-ui, @UI Designer, @expo-native-ui, @UX Researcher. I'm in Plan mode. I should investigate the codebase first to understand what the app is, its current state, then research design principles and modern top mobile apps, then produce a plan in conversation (not files unless asked).

Let me start by exploring the project structure, package.json, app.json, existing screens. Also launch subagents (UX Researcher, UI Designer) in parallel maybe. But first understand the app.

Let me look at the working directory.

Plan mode: don't modify files. Can use shell for read-only commands, glob/grep/read.

Let's explore.

**Tool: shell**

**Input:**
```json
{
  "command": "ls -la"
}
```

Get-ChildItem : A parameter cannot be found that matches parameter name 'la'.
At line:1 char:4
+ ls -la
+    ~~~
    + CategoryInfo          : InvalidArgument: (:) [Get-ChildItem], ParameterBindingException
    + FullyQualifiedErrorId : NamedParameterNotFound,Microsoft.PowerShell.Commands.GetChildItemCommand
 

Exit code: 1

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\package.json"
}
```

Read file D:\_Development\hesabak\package.json, lines 1-94
1: {
2:   "name": "hesabak",
3:   "version": "1.0.0",
4:   "main": "expo-router/entry",
5:   "dependencies": {
6:     "@expo/html-elements": "0.12.5",
7:     "@expo/ui": "~58.2.0",
8:     "@gluestack-ui/core": "5.0.18",
9:     "@gluestack-ui/utils": "5.0.6",
10:     "@legendapp/motion": "2.4.0",
11:     "expo": "~58.1.4",
12:     "expo-constants": "~58.0.16",
13:     "expo-device": "~58.0.5",
14:     "expo-font": "~58.0.12",
15:     "expo-glass-effect": "~58.0.6",
16:     "expo-image": "~58.0.19",
17:     "expo-linking": "~58.0.17",
18:     "expo-localization": "~58.0.5",
19:     "expo-router": "~58.1.1",
20:     "expo-splash-screen": "~58.0.15",
21:     "expo-status-bar": "~58.0.6",
22:     "expo-symbols": "~58.0.5",
23:     "expo-system-ui": "~58.0.7",
24:     "expo-web-browser": "~58.1.0",
25:     "nativewind": "5.0.0-rc.2",
26:     "react": "19.3.0",
27:     "react-aria": "3.45.0",
28:     "react-dom": "19.3.0",
29:     "react-native": "0.88.2",
30:     "react-native-css": "4.0.0-rc.1",
31:     "react-native-gesture-handler": "~3.3.0",
32:     "react-native-reanimated": "4.7.1",
33:     "react-native-safe-area-context": "~5.11.1",
34:     "react-native-screens": "~4.31.0",
35:     "react-native-svg": "15.16.0",
36:     "react-native-web": "~0.21.4",
37:     "react-native-worklets": "0.13.3",
38:     "react-stately": "3.39.0",
39:     "tailwind-variants": "0.1.20"
40:   },
41:   "devDependencies": {
42:     "@tailwindcss/postcss": "4.2.0",
43:     "@testing-library/react-native": "14.1.1",
44:     "@types/jest": "30.0.0",
45:     "@types/react": "~19.3.0",
46:     "babel-plugin-module-resolver": "5.0.0",
47:     "babel-preset-expo": "~58.0.31",
48:     "eslint": "^9.39.5",
49:     "eslint-config-expo": "~58.0.4",
50:     "expo-doctor": "^1.21.9",
51:     "jest": "~30.5.2",
52:     "jest-expo": "~58.0.17",
53:     "tailwindcss": "4.2.0",
54:     "typescript": "~6.0.3"
55:   },
56:   "scripts": {
57:     "start": "expo start",
58:     "reset-project": "node ./scripts/reset-project.js",
59:     "android": "expo start --android",
60:     "ios": "expo start --ios",
61:     "web": "expo start --web",
62:     "lint": "expo lint",
63:     "typecheck": "tsc --noEmit",
64:     "test": "jest",
65:     "test:watch": "jest --watch",
66:     "test:ci": "jest --ci --coverage"
67:   },
68:   "jest": {
69:     "preset": "jest-expo",
70:     "resolver": "react-native-reanimated/jest/resolver",
71:     "setupFilesAfterEnv": [
72:       "<rootDir>/jest.setup.js"
73:     ],
74:     "transformIgnorePatterns": [
75:       "node_modules/(?!(.pnpm|(jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg|standard-navigation|@gluestack-ui|@gluestack-ui/.*|nativewind|tailwind-variants|react-native-css|react-native-reanimated|react-native-worklets|react-native-safe-area-context))"
76:     ],
77:     "collectCoverageFrom": [
78:       "src/features/**/*.{ts,tsx}",
79:       "src/lib/**/*.{ts,tsx}",
80:       "!**/__tests__/**",
81:       "!**/mock/**",
82:       "!**/*.d.ts"
83:     ],
84:     "testPathIgnorePatterns": [
85:       "/node_modules/",
86:       "/e2e/",
87:       "/__tests__/test-utils\\.tsx$"
88:     ]
89:   },
90:   "private": true,
91:   "resolutions": {
92:     "lightningcss": "1.30.1"
93:   }
94: }

---

## Assistant

_Thinking:_

Shell is PowerShell on Windows. Let's list dirs and read app config, structure. Also AGENTS.md instructions: Expo docs, context7. Let me inspect repo.

**Tool: shell**

**Input:**
```json
{
  "command": "Get-ChildItem -Force | Select-Object Mode,Length,Name"
}
```


Mode   Length Name                     
----   ------ ----                     
d-----        .agents                  
d-----        .expo                    
d--h--        .git                     
d-----        .maestro                 
d-----        .opencode                
d-----        .vscode                  
d-----        assets                   
d-----        coverage                 
d-----        docs                     
d-----        node_modules             
d-----        scripts                  
d-----        src                      
-a---- 44     .env                     
-a---- 530    .gitignore               
-a---- 2598   AGENTS.md                
-a---- 1120   app.json                 
-a---- 374    babel.config.js          
-a---- 237    eslint.config.js         
-a---- 110    expo-env.d.ts            
-a---- 45     jest.setup.js            
-a---- 1106   LICENSE                  
-a---- 221    metro.config.js          
-a---- 44     nativewind-env.d.ts      
-a---- 133    opencode.json            
-a---- 3012   package.json             
-a---- 514360 pnpm-lock.yaml           
-a---- 73     pnpm-workspace.yaml      
-a---- 70     postcss.config.mjs       
-a---- 174    react-native-css-env.d.ts
-a---- 2187   README.md                
-a---- 8046   skills-lock.json         
-a---- 362    tsconfig.json            




**Tool: glob**

**Input:**
```json
{
  "pattern": "src/**/*"
}
```

D:\_Development\hesabak\src\lib\i18n\__tests__\translate-test.ts
D:\_Development\hesabak\src\lib\i18n\__tests__\formatters-test.ts
D:\_Development\hesabak\src\lib\i18n\__tests__\dictionary-test.ts
D:\_Development\hesabak\src\app\_layout.tsx
D:\_Development\hesabak\src\lib\i18n\types.ts
D:\_Development\hesabak\src\lib\i18n\translate.ts
D:\_Development\hesabak\src\lib\i18n\index.ts
D:\_Development\hesabak\src\lib\i18n\i18n-provider.tsx
D:\_Development\hesabak\src\lib\i18n\formatters.ts
D:\_Development\hesabak\src\lib\i18n\fa.ts
D:\_Development\hesabak\src\lib\i18n\en.ts
D:\_Development\hesabak\src\constants\theme.ts
D:\_Development\hesabak\src\app\(tabs)\_layout.tsx
D:\_Development\hesabak\src\app\(tabs)\index.tsx
D:\_Development\hesabak\src\app\(tabs)\explore.tsx
D:\_Development\hesabak\src\global.css
D:\_Development\hesabak\src\app\(auth)\_layout.tsx
D:\_Development\hesabak\src\app\(auth)\signup.tsx
D:\_Development\hesabak\src\app\(auth)\login.tsx
D:\_Development\hesabak\src\lib\auth\auth-repository.ts
D:\_Development\hesabak\src\lib\auth\auth-repository.provider.ts
D:\_Development\hesabak\src\lib\auth\auth-messages.ts
D:\_Development\hesabak\src\lib\auth\auth-context.tsx
D:\_Development\hesabak\src\lib\auth\password-strength.ts
D:\_Development\hesabak\src\hooks\use-theme.ts
D:\_Development\hesabak\src\hooks\use-color-scheme.web.ts
D:\_Development\hesabak\src\hooks\use-color-scheme.ts
D:\_Development\hesabak\src\lib\auth\types.ts
D:\_Development\hesabak\src\lib\auth\validation.ts
D:\_Development\hesabak\src\components\app-tabs.web.tsx
D:\_Development\hesabak\src\components\app-tabs.tsx
D:\_Development\hesabak\src\components\animated-icon.web.tsx
D:\_Development\hesabak\src\components\animated-icon.tsx
D:\_Development\hesabak\src\components\animated-icon.module.css
D:\_Development\hesabak\src\components\themed-text.tsx
D:\_Development\hesabak\src\components\hint-row.tsx
D:\_Development\hesabak\src\components\external-link.tsx
D:\_Development\hesabak\src\components\web-badge.tsx
D:\_Development\hesabak\src\components\themed-view.tsx
D:\_Development\hesabak\src\lib\auth\__tests__\validation-test.ts
D:\_Development\hesabak\src\lib\auth\__tests__\password-strength-test.ts
D:\_Development\hesabak\src\lib\auth\__tests__\auth-repository.provider-test.ts
D:\_Development\hesabak\src\lib\auth\__tests__\auth-repository.mock-test.ts
D:\_Development\hesabak\src\lib\auth\__tests__\auth-messages-test.ts
D:\_Development\hesabak\src\lib\auth\__tests__\auth-context-test.tsx
D:\_Development\hesabak\src\lib\auth\mock\fixtures.ts
D:\_Development\hesabak\src\lib\auth\mock\auth-repository.mock.ts
D:\_Development\hesabak\src\features\auth\__tests__\form-field-test.tsx
D:\_Development\hesabak\src\components\ui\text\styles.tsx
D:\_Development\hesabak\src\features\auth\__tests__\use-signup-form-test.tsx
D:\_Development\hesabak\src\features\auth\__tests__\auth-error-banner-test.tsx
D:\_Development\hesabak\src\components\ui\text\index.web.tsx
D:\_Development\hesabak\src\features\auth\__tests__\use-login-form-test.tsx
D:\_Development\hesabak\src\components\ui\text\index.tsx
D:\_Development\hesabak\src\features\auth\__tests__\test-utils.tsx
D:\_Development\hesabak\src\features\auth\__tests__\signup-screen-test.tsx
D:\_Development\hesabak\src\features\auth\__tests__\password-strength-meter-test.tsx
D:\_Development\hesabak\src\features\auth\__tests__\login-screen-test.tsx
D:\_Development\hesabak\src\features\auth\hooks\use-login-form.ts
D:\_Development\hesabak\src\features\auth\hooks\use-signup-form.ts
D:\_Development\hesabak\src\components\ui\collapsible.tsx
D:\_Development\hesabak\src\components\ui\input\index.tsx
D:\_Development\hesabak\src\features\auth\screens\signup-screen.tsx
D:\_Development\hesabak\src\features\auth\screens\login-screen.tsx
D:\_Development\hesabak\src\features\auth\README.md
D:\_Development\hesabak\src\features\auth\components\auth-shell.tsx
D:\_Development\hesabak\src\features\auth\components\auth-error-banner.tsx
D:\_Development\hesabak\src\features\auth\components\form-field.tsx
D:\_Development\hesabak\src\features\auth\components\password-strength-meter.tsx
D:\_Development\hesabak\src\components\ui\card\styles.tsx
D:\_Development\hesabak\src\components\ui\gluestack-ui-provider\script.ts
D:\_Development\hesabak\src\components\ui\card\index.web.tsx
D:\_Development\hesabak\src\components\ui\gluestack-ui-provider\index.web.tsx
D:\_Development\hesabak\src\components\ui\card\index.tsx
D:\_Development\hesabak\src\components\ui\gluestack-ui-provider\index.tsx
D:\_Development\hesabak\src\components\ui\button\index.tsx

---

## Assistant

_Thinking:_

Let's read key files: README, app.json, docs, src/app layouts, theme, auth screens, tabs, i18n. Also check docs folder.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\README.md"
}
```

Read file D:\_Development\hesabak\README.md, lines 1-56
1: # Welcome to your Expo app 👋
2: 
3: This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).
4: 
5: ## Get started
6: 
7: 1. Install dependencies
8: 
9:    ```bash
10:    npm install
11:    ```
12: 
13: 2. Start the app
14: 
15:    ```bash
16:    npx expo start
17:    ```
18: 
19: In the output, you'll find options to open the app in a
20: 
21: - [development build](https://docs.expo.dev/develop/development-builds/introduction/)
22: - [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
23: - [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
24: - [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo
25: 
26: You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).
27: 
28: ## Get a fresh project
29: 
30: When you're ready, run:
31: 
32: ```bash
33: npm run reset-project
34: ```
35: 
36: This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.
37: 
38: ### Other setup steps
39: 
40: - To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
41: - If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
42: - Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)
43: 
44: ## Learn more
45: 
46: To learn more about developing your project with Expo, look at the following resources:
47: 
48: - [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
49: - [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.
50: 
51: ## Join the community
52: 
53: Join our community of developers creating universal apps.
54: 
55: - [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
56: - [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\app.json"
}
```

Read file D:\_Development\hesabak\app.json, lines 1-44
1: {
2:   "expo": {
3:     "name": "hesabak",
4:     "slug": "hesabak",
5:     "version": "1.0.0",
6:     "orientation": "portrait",
7:     "icon": "./assets/images/icon.png",
8:     "scheme": "hesabak",
9:     "userInterfaceStyle": "automatic",
10:     "ios": {
11:       "bundleIdentifier": "app.hesabak",
12:       "icon": "./assets/expo.icon"
13:     },
14:     "android": {
15:       "package": "app.hesabak",
16:       "adaptiveIcon": {
17:         "backgroundColor": "#E6F4FE",
18:         "foregroundImage": "./assets/images/android-icon-foreground.png",
19:         "backgroundImage": "./assets/images/android-icon-background.png",
20:         "monochromeImage": "./assets/images/android-icon-monochrome.png"
21:       },
22:       "predictiveBackGestureEnabled": false
23:     },
24:     "web": {
25:       "output": "server",
26:       "favicon": "./assets/images/favicon.png"
27:     },
28:     "plugins": [
29:       "expo-router",
30:       [
31:         "expo-splash-screen",
32:         {
33:           "backgroundColor": "#208AEF",
34:           "image": "./assets/images/splash-icon.png",
35:           "imageWidth": 76
36:         }
37:       ]
38:     ],
39:     "experiments": {
40:       "typedRoutes": true,
41:       "reactCompiler": true
42:     }
43:   }
44: }

**Tool: glob**

**Input:**
```json
{
  "pattern": "docs/**/*"
}
```

D:\_Development\hesabak\docs\GLOSSARY.md
D:\_Development\hesabak\docs\GIT_WORKFLOW.md
D:\_Development\hesabak\docs\DEVELOPMENT_PIPELINE.md
D:\_Development\hesabak\docs\DECISIONS.md
D:\_Development\hesabak\docs\DATA_MODEL.md
D:\_Development\hesabak\docs\COMMIT_CONVENTION.md
D:\_Development\hesabak\docs\ARCHITECTURE.md
D:\_Development\hesabak\docs\README.md
D:\_Development\hesabak\docs\PROJECT_OVERVIEW.md
D:\_Development\hesabak\docs\MOCK_DATA.md
D:\_Development\hesabak\docs\LOCALIZATION.md
D:\_Development\hesabak\docs\ROADMAP.md
D:\_Development\hesabak\docs\clean-code\08-REVIEW-CHECKLIST.md
D:\_Development\hesabak\docs\clean-code\07-ACCESSIBILITY.md
D:\_Development\hesabak\docs\clean-code\06-STYLING-RTL-I18N.md
D:\_Development\hesabak\docs\clean-code\05-ERROR-HANDLING.md
D:\_Development\hesabak\docs\clean-code\04-STATE-AND-DATA-FLOW.md
D:\_Development\hesabak\docs\clean-code\03-COMPONENTS-AND-HOOKS.md
D:\_Development\hesabak\docs\clean-code\02-TYPES-AND-CONTRACTS.md
D:\_Development\hesabak\docs\clean-code\01-NAMING-AND-STRUCTURE.md
D:\_Development\hesabak\docs\TESTING.md
D:\_Development\hesabak\docs\specs\12-ACCESSIBILITY-AND-TESTS.md
D:\_Development\hesabak\docs\specs\11-EXPORT.md
D:\_Development\hesabak\docs\specs\10-SETTINGS.md
D:\_Development\hesabak\docs\specs\09-ANALYSIS.md
D:\_Development\hesabak\docs\specs\08-DASHBOARD.md
D:\_Development\hesabak\docs\specs\07-BUDGETS.md
D:\_Development\hesabak\docs\specs\06-RECURRING-AND-DEBTS.md
D:\_Development\hesabak\docs\specs\05-JOBS-AND-INCOME.md
D:\_Development\hesabak\docs\specs\04-TRANSACTIONS.md
D:\_Development\hesabak\docs\specs\03-ACCOUNTS-AND-CATEGORIES.md
D:\_Development\hesabak\docs\specs\02-APPEARANCE.md
D:\_Development\hesabak\docs\specs\01-ONBOARDING.md
D:\_Development\hesabak\docs\specs\00-SCREEN-MAP.md
D:\_Development\hesabak\docs\security\03-DATA-AT-REST.md
D:\_Development\hesabak\docs\security\02-AUTH-AND-SESSION.md
D:\_Development\hesabak\docs\security\01-SECRETS-AND-CONFIG.md
D:\_Development\hesabak\docs\security\05-INPUT-AND-VALIDATION.md
D:\_Development\hesabak\docs\security\04-NETWORK-AND-API.md
D:\_Development\hesabak\docs\security\06-PLATFORM-HARDENING.md
D:\_Development\hesabak\docs\security\07-DEPENDENCIES-AND-SUPPLY-CHAIN.md
D:\_Development\hesabak\docs\security\08-PRIVACY-AND-LOGGING.md

**Tool: glob**

**Input:**
```json
{
  "pattern": "assets/**/*"
}
```

D:\_Development\hesabak\assets\images\expo-logo.png
D:\_Development\hesabak\assets\images\tutorial-web.png
D:\_Development\hesabak\assets\images\expo-badge.png
D:\_Development\hesabak\assets\images\expo-badge-white.png
D:\_Development\hesabak\assets\images\android-icon-monochrome.png
D:\_Development\hesabak\assets\images\android-icon-foreground.png
D:\_Development\hesabak\assets\images\android-icon-background.png
D:\_Development\hesabak\assets\images\tabIcons\home@3x.png
D:\_Development\hesabak\assets\expo.icon\icon.json
D:\_Development\hesabak\assets\images\tabIcons\home@2x.png
D:\_Development\hesabak\assets\images\tabIcons\home.png
D:\_Development\hesabak\assets\images\tabIcons\explore@3x.png
D:\_Development\hesabak\assets\images\tabIcons\explore@2x.png
D:\_Development\hesabak\assets\images\react-logo@3x.png
D:\_Development\hesabak\assets\images\tabIcons\explore.png
D:\_Development\hesabak\assets\images\react-logo@2x.png
D:\_Development\hesabak\assets\images\react-logo.png
D:\_Development\hesabak\assets\images\logo-glow.png
D:\_Development\hesabak\assets\images\icon.png
D:\_Development\hesabak\assets\images\favicon.png
D:\_Development\hesabak\assets\images\splash-icon.png
D:\_Development\hesabak\assets\expo.icon\Assets\grid.png
D:\_Development\hesabak\assets\expo.icon\Assets\expo-symbol 2.svg

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\app\\_layout.tsx"
}
```

Read file D:\_Development\hesabak\src\app\_layout.tsx, lines 1-43
1: import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
2: import * as SplashScreen from 'expo-splash-screen';
3: import { useColorScheme } from 'react-native';
4: 
5: import { AnimatedSplashOverlay } from '@/components/animated-icon';
6: import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
7: import { SessionProvider, useSession } from '@/lib/auth/auth-context';
8: import { I18nProvider } from '@/lib/i18n';
9: import '@/global.css';
10: 
11: SplashScreen.preventAutoHideAsync();
12: 
13: export default function RootLayout() {
14:   const colorScheme = useColorScheme();
15:   return (
16:     <I18nProvider>
17:       <GluestackUIProvider mode={colorScheme === 'dark' ? 'dark' : 'light'}>
18:         <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
19:           <SessionProvider>
20:             <AnimatedSplashOverlay />
21:             <RootNavigator />
22:           </SessionProvider>
23:         </ThemeProvider>
24:       </GluestackUIProvider>
25:     </I18nProvider>
26:   );
27: }
28: 
29: function RootNavigator() {
30:   const { user } = useSession();
31: 
32:   return (
33:     <Stack screenOptions={{ headerShown: false }}>
34:       <Stack.Protected guard={!!user}>
35:         <Stack.Screen name="(tabs)" />
36:       </Stack.Protected>
37: 
38:       <Stack.Protected guard={!user}>
39:         <Stack.Screen name="(auth)" />
40:       </Stack.Protected>
41:     </Stack>
42:   );
43: }

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\app\\(tabs)\\_layout.tsx"
}
```

Read file D:\_Development\hesabak\src\app\(tabs)\_layout.tsx, lines 1-5
1: import AppTabs from '@/components/app-tabs';
2: 
3: export default function TabsLayout() {
4:   return <AppTabs />;
5: }

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\constants\\theme.ts"
}
```

Read file D:\_Development\hesabak\src\constants\theme.ts, lines 1-65
1: /**
2:  * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
3:  * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
4:  */
5: 
6: import '@/global.css';
7: 
8: import { Platform } from 'react-native';
9: 
10: export const Colors = {
11:   light: {
12:     text: '#000000',
13:     background: '#ffffff',
14:     backgroundElement: '#F0F0F3',
15:     backgroundSelected: '#E0E1E6',
16:     textSecondary: '#60646C',
17:   },
18:   dark: {
19:     text: '#ffffff',
20:     background: '#000000',
21:     backgroundElement: '#212225',
22:     backgroundSelected: '#2E3135',
23:     textSecondary: '#B0B4BA',
24:   },
25: } as const;
26: 
27: export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
28: 
29: export const Fonts = Platform.select({
30:   ios: {
31:     /** iOS `UIFontDescriptorSystemDesignDefault` */
32:     sans: 'system-ui',
33:     /** iOS `UIFontDescriptorSystemDesignSerif` */
34:     serif: 'ui-serif',
35:     /** iOS `UIFontDescriptorSystemDesignRounded` */
36:     rounded: 'ui-rounded',
37:     /** iOS `UIFontDescriptorSystemDesignMonospaced` */
38:     mono: 'ui-monospace',
39:   },
40:   default: {
41:     sans: 'normal',
42:     serif: 'serif',
43:     rounded: 'normal',
44:     mono: 'monospace',
45:   },
46:   web: {
47:     sans: 'var(--font-display)',
48:     serif: 'var(--font-serif)',
49:     rounded: 'var(--font-rounded)',
50:     mono: 'var(--font-mono)',
51:   },
52: });
53: 
54: export const Spacing = {
55:   half: 2,
56:   one: 4,
57:   two: 8,
58:   three: 16,
59:   four: 24,
60:   five: 32,
61:   six: 64,
62: } as const;
63: 
64: export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
65: export const MaxContentWidth = 800;

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\app\\(tabs)\\index.tsx"
}
```

Read file D:\_Development\hesabak\src\app\(tabs)\index.tsx, lines 1-55
1: import { useState } from 'react';
2: import { ScrollView, View } from 'react-native';
3: import { SafeAreaView } from 'react-native-safe-area-context';
4: 
5: import { Button, ButtonText } from '@/components/ui/button';
6: import { Card } from '@/components/ui/card';
7: import { Input, InputField } from '@/components/ui/input';
8: import { Text } from '@/components/ui/text';
9: import { useSession } from '@/lib/auth/auth-context';
10: import { useT } from '@/lib/i18n';
11: 
12: export default function HomeScreen() {
13:   const t = useT();
14:   const { user, signOut } = useSession();
15:   const [name, setName] = useState('');
16: 
17:   const trimmedName = name.trim();
18:   const greeting = trimmedName ? t('home.hello', { name: trimmedName }) : t('home.greeting');
19: 
20:   return (
21:     <SafeAreaView className="flex-1 bg-background">
22:       <ScrollView contentContainerClassName="flex-grow justify-center p-5">
23:         <Card className="gap-5 p-5">
24:           <View className="gap-1">
25:             <Text size="2xl" bold className="text-foreground">
26:               {greeting}
27:             </Text>
28:             {user ? (
29:               <Text size="sm" className="text-muted-foreground">
30:                 {t('home.signedInAs', { username: user.username })}
31:               </Text>
32:             ) : null}
33:           </View>
34: 
35:           <View className="gap-2">
36:             <Text size="sm" bold className="text-foreground">
37:               {t('home.yourName')}
38:             </Text>
39:             <Input>
40:               <InputField
41:                 placeholder={t('home.namePlaceholder')}
42:                 value={name}
43:                 onChangeText={setName}
44:               />
45:             </Input>
46:           </View>
47: 
48:           <Button variant="outline" onPress={signOut}>
49:             <ButtonText>{t('home.signOut')}</ButtonText>
50:           </Button>
51:         </Card>
52:       </ScrollView>
53:     </SafeAreaView>
54:   );
55: }

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\app\\(tabs)\\explore.tsx"
}
```

Read file D:\_Development\hesabak\src\app\(tabs)\explore.tsx, lines 1-180
1: import { Image } from 'expo-image';
2: import { SymbolView } from 'expo-symbols';
3: import { Platform, Pressable, ScrollView, StyleSheet } from 'react-native';
4: import { useSafeAreaInsets } from 'react-native-safe-area-context';
5: 
6: import { ExternalLink } from '@/components/external-link';
7: import { ThemedText } from '@/components/themed-text';
8: import { ThemedView } from '@/components/themed-view';
9: import { Collapsible } from '@/components/ui/collapsible';
10: import { WebBadge } from '@/components/web-badge';
11: import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
12: import { useTheme } from '@/hooks/use-theme';
13: 
14: export default function TabTwoScreen() {
15:   const safeAreaInsets = useSafeAreaInsets();
16:   const insets = {
17:     ...safeAreaInsets,
18:     bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
19:   };
20:   const theme = useTheme();
21: 
22:   const contentPlatformStyle = Platform.select({
23:     android: {
24:       paddingTop: insets.top,
25:       paddingLeft: insets.left,
26:       paddingRight: insets.right,
27:       paddingBottom: insets.bottom,
28:     },
29:     web: {
30:       paddingTop: Spacing.six,
31:       paddingBottom: Spacing.four,
32:     },
33:   });
34: 
35:   return (
36:     <ScrollView
37:       style={[styles.scrollView, { backgroundColor: theme.background }]}
38:       contentInset={insets}
39:       contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}>
40:       <ThemedView style={styles.container}>
41:         <ThemedView style={styles.titleContainer}>
42:           <ThemedText type="subtitle">Explore</ThemedText>
43:           <ThemedText style={styles.centerText} themeColor="textSecondary">
44:             This starter app includes example{'\n'}code to help you get started.
45:           </ThemedText>
46: 
47:           <ExternalLink href="https://docs.expo.dev" asChild>
48:             <Pressable style={({ pressed }) => pressed && styles.pressed}>
49:               <ThemedView type="backgroundElement" style={styles.linkButton}>
50:                 <ThemedText type="link">Expo documentation</ThemedText>
51:                 <SymbolView
52:                   tintColor={theme.text}
53:                   name={{ ios: 'arrow.up.right.square', android: 'link', web: 'link' }}
54:                   size={12}
55:                 />
56:               </ThemedView>
57:             </Pressable>
58:           </ExternalLink>
59:         </ThemedView>
60: 
61:         <ThemedView style={styles.sectionsWrapper}>
62:           <Collapsible title="File-based routing">
63:             <ThemedText type="small">
64:               This app has two screens: <ThemedText type="code">src/app/index.tsx</ThemedText> and{' '}
65:               <ThemedText type="code">src/app/explore.tsx</ThemedText>
66:             </ThemedText>
67:             <ThemedText type="small">
68:               The layout file in <ThemedText type="code">src/app/_layout.tsx</ThemedText> sets up
69:               the tab navigator.
70:             </ThemedText>
71:             <ExternalLink href="https://docs.expo.dev/router/introduction">
72:               <ThemedText type="linkPrimary">Learn more</ThemedText>
73:             </ExternalLink>
74:           </Collapsible>
75: 
76:           <Collapsible title="Android, iOS, and web support">
77:             <ThemedView type="backgroundElement" style={styles.collapsibleContent}>
78:               <ThemedText type="small">
79:                 You can open this project on Android, iOS, and the web. To open the web version,
80:                 press <ThemedText type="smallBold">w</ThemedText> in the terminal running this
81:                 project.
82:               </ThemedText>
83:               <Image
84:                 source={require('@/assets/images/tutorial-web.png')}
85:                 style={styles.imageTutorial}
86:               />
87:             </ThemedView>
88:           </Collapsible>
89: 
90:           <Collapsible title="Images">
91:             <ThemedText type="small">
92:               For static images, you can use the <ThemedText type="code">@2x</ThemedText> and{' '}
93:               <ThemedText type="code">@3x</ThemedText> suffixes to provide files for different
94:               screen densities.
95:             </ThemedText>
96:             <Image source={require('@/assets/images/react-logo.png')} style={styles.imageReact} />
97:             <ExternalLink href="https://reactnative.dev/docs/images">
98:               <ThemedText type="linkPrimary">Learn more</ThemedText>
99:             </ExternalLink>
100:           </Collapsible>
101: 
102:           <Collapsible title="Light and dark mode components">
103:             <ThemedText type="small">
104:               This template has light and dark mode support. The{' '}
105:               <ThemedText type="code">useColorScheme()</ThemedText> hook lets you inspect what the
106:               user&apos;s current color scheme is, and so you can adjust UI colors accordingly.
107:             </ThemedText>
108:             <ExternalLink href="https://docs.expo.dev/develop/user-interface/color-themes/">
109:               <ThemedText type="linkPrimary">Learn more</ThemedText>
110:             </ExternalLink>
111:           </Collapsible>
112: 
113:           <Collapsible title="Animations">
114:             <ThemedText type="small">
115:               This template includes an example of an animated component. The{' '}
116:               <ThemedText type="code">src/components/ui/collapsible.tsx</ThemedText> component uses
117:               the powerful <ThemedText type="code">react-native-reanimated</ThemedText> library to
118:               animate opening this hint.
119:             </ThemedText>
120:           </Collapsible>
121:         </ThemedView>
122:         {Platform.OS === 'web' && <WebBadge />}
123:       </ThemedView>
124:     </ScrollView>
125:   );
126: }
127: 
128: const styles = StyleSheet.create({
129:   scrollView: {
130:     flex: 1,
131:   },
132:   contentContainer: {
133:     flexDirection: 'row',
134:     justifyContent: 'center',
135:   },
136:   container: {
137:     maxWidth: MaxContentWidth,
138:     flexGrow: 1,
139:   },
140:   titleContainer: {
141:     gap: Spacing.three,
142:     alignItems: 'center',
143:     paddingHorizontal: Spacing.four,
144:     paddingVertical: Spacing.six,
145:   },
146:   centerText: {
147:     textAlign: 'center',
148:   },
149:   pressed: {
150:     opacity: 0.7,
151:   },
152:   linkButton: {
153:     flexDirection: 'row',
154:     paddingHorizontal: Spacing.four,
155:     paddingVertical: Spacing.two,
156:     borderRadius: Spacing.five,
157:     justifyContent: 'center',
158:     gap: Spacing.one,
159:     alignItems: 'center',
160:   },
161:   sectionsWrapper: {
162:     gap: Spacing.five,
163:     paddingHorizontal: Spacing.four,
164:     paddingTop: Spacing.three,
165:   },
166:   collapsibleContent: {
167:     alignItems: 'center',
168:   },
169:   imageTutorial: {
170:     width: '100%',
171:     aspectRatio: 296 / 171,
172:     borderRadius: Spacing.three,
173:     marginTop: Spacing.two,
174:   },
175:   imageReact: {
176:     width: 100,
177:     height: 100,
178:     alignSelf: 'center',
179:   },
180: });

---

## Assistant

_Thinking:_

There are docs/specs — a full app spec (Persian personal finance app "hesabak"?). Read docs: PROJECT_OVERVIEW, ROADMAP, specs/00-SCREEN-MAP, 02-APPEARANCE, DECISIONS, ARCHITECTURE. Also docs/clean-code/06-STYLING-RTL-I18N, 07-ACCESSIBILITY.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\PROJECT_OVERVIEW.md"
}
```

Read file D:\_Development\hesabak\docs\PROJECT_OVERVIEW.md, lines 1-188
1: # Project Overview — Hesabak
2: 
3: Hesabak (حسابک) is a local-first personal finance tracker for Persian- and
4: English-speaking users. It records **where money is**, **where it came from**,
5: **where it went**, and **how it compares to a budget** — daily, weekly, and
6: monthly — on the phone, with no account and no network required.
7: 
8: | Fact | Value |
9: | --- | --- |
10: | Platform | Expo SDK 58, React Native 0.88, React 19.3 (iOS, Android; web builds untested) |
11: | Styling | NativeWind 5 (RC), gluestack-ui, semantic tokens in `src/global.css` |
12: | Routing | Expo Router, file-based, thin routes |
13: | Backend | none in v1 — AsyncStorage local ledger behind a repository interface |
14: | Languages | Persian (`fa`, RTL) and English (`en`, LTR) |
15: | Money | integer Toman (canonical), optional Rial display projection |
16: | Calendar | one canonical calendar per ledger: Jalali (default for `fa`) or Gregorian |
17: 
18: See [`README.md`](./README.md) for the full document index.
19: 
20: ---
21: 
22: ## Goals
23: 
24: ### Product goals
25: 
26: 1. **Answer "how much do I have, and where?" in one screen.** The home tab shows
27:    total balance, each account's balance, and this period's income and expense.
28: 2. **Make recurring money effortless.** Bills, subscriptions, debts, and salary
29:    should appear when they are due and become real transactions with one tap.
30: 3. **Keep budgets honest.** Overall and per-category budgets compare against real
31:    expense transactions in the ledger's canonical calendar week/month.
32: 4. **Work offline, in Persian and English, without an account.** No sign-up, no
33:    backend, no network permission.
34: 5. **Never show a wrong number.** Every aggregate is computed from the transaction
35:    list; transfers, adjustments, and debt principal never pollute spending totals.
36: 
37: ### Engineering goals
38: 
39: 1. Typed domain model in `src/lib/finance/types.ts` — no `any`, no UI imports.
40: 2. One repository interface per concern; the local AsyncStorage store implements
41:    it in v1, a live backend can replace it without touching screens.
42: 3. Every acceptance criterion has a named Jest test, a manual step, or a Maestro
43:    flow.
44: 4. No secret, credential, or remote code enters the bundle. See
45:    [`security/`](./security/).
46: 5. Accessibility is a merge gate: labels/roles, 200% text scale, AA contrast,
47:    screen-reader pass per feature.
48: 6. The diff stays small: feature folders, thin routes, one concern per commit.
49: 
50: ---
51: 
52: ## Target user
53: 
54: - A salaried or self-employed person in Iran (or a Persian speaker elsewhere) who
55:   currently tracks money in a notes app or spreadsheet.
56: - Uses one main currency (Toman) and has one or more accounts: cash, bank, card.
57: - Has regular bills/subscriptions, may owe or be owed money, and may hold more
58:   than one job (e.g. a monthly salary plus hourly freelance work).
59: - Switches between Persian and English, or uses apps in English on an Iranian
60:   phone; expects Persian digits and Jalali dates in Persian mode.
61: - Uses a phone one-handed; needs large text, dark mode, and a lock when the phone
62:   is handed to someone else.
63: 
64: ---
65: 
66: ## Product pillars (features)
67: 
68: | Pillar | What it does | Specs |
69: | --- | --- | --- |
70: | **1. Core ledger** | accounts, opening balances, categories, typed transactions | `03`, `04` |
71: | **2. Incomes & jobs** | hourly, weekly, monthly, project jobs; auto salary; hour logging | `05` |
72: | **3. Recurring & debts** | bills, subscriptions, debts in both directions, mark paid | `06` |
73: | **4. Budgets & insight** | overall and category budgets; dashboard; analysis charts; export | `07`, `08`, `09`, `11` |
74: 
75: Plus cross-cutting: onboarding (`01`), appearance/localization (`02`),
76: settings (`10`), accessibility and tests (`12`).
77: 
78: ---
79: 
80: ## Scope (v1)
81: 
82: ### In scope
83: 
84: - Onboarding: language, canonical calendar, currency confirmation, display name,
85:   first account with opening balance.
86: - Accounts: cash / bank / card, opening balances, negative balances shown,
87:   archive instead of delete.
88: - Categories: seeded bilingual defaults plus custom categories; expense and income
89:   sets; archive never delete.
90: - Transactions: expense, income, transfer (two linked legs), adjustment,
91:   debt payment (principal + interest).
92: - Jobs: multiple concurrent jobs, income kinds hourly / weekly / monthly /
93:   project; auto-posted salary idempotent per period; hourly hour logs; project
94:   partial payments until completed.
95: - Recurring: bill, subscription, debt (payable / receivable), cadences
96:   daily/weekly/monthly/yearly with interval, pause, end date, one due item per
97:   rule, mark-paid generates a transaction.
98: - Budgets: overall and optional per-category, daily/weekly/monthly periods in the
99:   canonical calendar, no rollover, visual over-budget state only.
100: - Dashboard: the agreed list in [`specs/08-DASHBOARD.md`](./specs/08-DASHBOARD.md).
101: - Analysis: 6-period income vs expense chart and category breakdown using
102:   `react-native-chart-kit` v2.
103: - Settings: profile name, theme (system/light/dark), font size
104:   (small/medium/large), language, Rial display toggle, app lock, accounts,
105:   categories, export.
106: - Export: JSON full backup + CSV transactions via the share sheet.
107: - App lock: biometrics or device passcode on cold start and after 60 seconds in
108:   the background; can be disabled in settings.
109: - Persian and English UI, Jalali and Gregorian canonical calendars, Persian and
110:   Latin digits.
111: 
112: ### Out of scope (v1)
113: 
114: - Login, sign-up, passwords, password reset, social auth. Auth screens stay in the
115:   repo unmounted for the future backend; no login gate in v1.
116: - Backend, cloud sync, multi-device, accounts/identity.
117: - Multiple currencies or exchange rates. Mixed currencies are rejected.
118: - Real `.xlsx`/Excel writer. CSV is the spreadsheet format.
119: - Import/restore UI. JSON is export-only.
120: - Receipt photos, camera, file picker, attachments.
121: - Push notifications, reminders, local scheduled notifications.
122: - Bank integration, SMS parsing, split expenses.
123: - Accounts of type savings, dedicated savings goals, loans with amortization
124:   schedules, interest-rate calculations.
125: - Web feature work and Playwright tests. Web build is kept working but untested.
126: - Charts on the dashboard, pie/donut charts, and chart gesture interaction beyond
127:   the library defaults.
128: - Deleting users, category hard-delete, transaction soft delete/undo history.
129: 
130: ---
131: 
132: ## Product principles
133: 
134: 1. **The transaction is the single source of truth.** Every number is derived from
135:    transactions; nothing stores a running total. Editing or deleting a transaction
136:    recomputes everything.
137: 2. **Excluded types never pollute totals.** Transfers, adjustments, and debt
138:    principal move balance only. Only expense transactions, income transactions,
139:    and debt interest enter income/expense/budget/analysis.
140: 3. **The canonical calendar is fixed per ledger.** Switching language changes
141:    labels and digits, never period boundaries or totals.
142: 4. **Inputs are Toman; display can be Rial.** Canonical storage is integer Toman.
143:    Rial is `value × 10` display only.
144: 5. **Money never requires a network.** All reads and writes are local. There are no
145:    secrets and no remote code.
146: 6. **Local data is protected by a lock, not encryption.** Plaintext AsyncStorage is
147:    an accepted v1 risk documented in
148:    [`security/03-DATA-AT-REST.md`](./security/03-DATA-AT-REST.md); encryption
149:    arrives with the backend key story.
150: 7. **Bilingual by construction.** No user-facing literal in a component; every
151:    string is a translation key present in both dictionaries.
152: 8. **Mobile first, accessible by default.** Touch targets ≥ 44 pt, text scales to
153:    200% without clipping, contrast passes AA, meaning is never colour-only.
154: 
155: ---
156: 
157: ## Success criteria
158: 
159: - A new user can complete onboarding and record their first expense in under one
160:   minute.
161: - Dashboard totals equal the hand-computed sum of fixture transactions (verified by
162:   unit tests), including with transfers, adjustments, and debt interest present.
163: - Opening the app on a payday auto-posts exactly one salary per job per period,
164:   even across repeated opens and after deleting a posted salary.
165: - Recurring rules never show more than one overdue item; marking paid creates a
166:   transaction and advances the rule once.
167: - A transfer appears in both account histories and changes no income, expense,
168:   budget, or chart total.
169: - Switching `fa` ↔ `en` changes labels and digits but leaves every total and
170:   budget status identical; direction change prompts to restart.
171: - Export produces a valid JSON backup and a UTF-8 CSV that Excel opens with Persian
172:   text intact.
173: - Jest suite green, typecheck and lint clean, `expo-doctor` clean, three Maestro
174:   flows green on a development build.
175: 
176: ---
177: 
178: ## Current state of the repo
179: 
180: | Item | Status |
181: | --- | --- |
182: | Thin routes, feature-based auth, mock auth repository | done |
183: | i18n foundation (fa/en dictionaries, provider, formatters, tests) | done (calendar refactor pending — see `LOCALIZATION.md`) |
184: | Jest 30 + jest-expo + RNTL 14, 26 passing tests | done |
185: | ESLint, typecheck, `expo-doctor` 20/20 | done |
186: | Finance specs, data model, roadmap | this docs set |
187: | Onboarding, finance core, transactions, jobs, recurring, budgets, dashboard, analysis, settings, export | not started |
188: | Git commits | none yet (unborn `dev`; see `ROADMAP.md`) |

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\ROADMAP.md"
}
```

Read file D:\_Development\hesabak\docs\ROADMAP.md, lines 1-123
1: # Roadmap
2: 
3: Order of work, branch names, prerequisites, and known risks. Specs live in
4: [`specs/`](./specs/); rules of the pipeline in
5: [`DEVELOPMENT_PIPELINE.md`](./DEVELOPMENT_PIPELINE.md).
6: 
7: ---
8: 
9: ## Done
10: 
11: | Step | Deliverable | State |
12: | --- | --- | --- |
13: | 0 | Tooling: Jest 30, `jest-expo` 58, RNTL 14, `expo-doctor`, scripts, `.gitignore`, `allowBuilds` | done |
14: | 1 | i18n foundation: `src/lib/i18n/*` (fa/en, provider, formatters), wired into routes/auth; 26 tests green | done |
15: | — | Architecture, mock data, testing, git, security, clean-code docs | done |
16: | — | Product docs: overview, glossary, decisions, data model, localization, specs | done (this set) |
17: 
18: ---
19: 
20: ## Build order
21: 
22: Each row is one branch cut from `dev`, merged back into `dev` with `--no-ff`
23: after the gate passes. No row starts before the previous one is merged.
24: 
25: | # | Branch | Spec(s) | Scope | Gate |
26: | --- | --- | --- | --- | --- |
27: | 0 | `chore/bootstrap` (on `main`? no — see note) | — | Initial commit of the existing tree, then `dev` bootstrapped | `pnpm typecheck`, `pnpm lint`, `pnpm test`, `expo-doctor` |
28: | 1 | `feature/appearance` | `02-APPEARANCE`, `10-SETTINGS` (appearance section) | settings persistence, theme override, font asset + size, language switch, restart prompt, Rial display toggle | unit + component tests, 200% font check |
29: | 2 | `feature/finance-core` | `03-ACCOUNTS-AND-CATEGORIES`, `DATA_MODEL`, `LOCALIZATION` | `src/lib/finance/*`: types, calendar (Jalali + Gregorian + periods), validators, selectors, AsyncStorage repository, migrations, fixtures; accounts + categories screens & routes; fix `formatDate` calendar bug | unit tests for every aggregate, calendar, validator, repository contract |
30: | 3 | `feature/onboarding` | `01-ONBOARDING` | 4-step flow, root gating (`onboardingComplete`), seed categories, first account | component tests; route gating |
31: | 4 | `feature/transactions` | `04-TRANSACTIONS` | expense / income / transfer / adjustment CRUD, lists, shared date picker, edit/delete | unit + component; then author Maestro flows |
32: | 5 | `feature/jobs` | `05-JOBS-AND-INCOME` | jobs CRUD, payday auto-post + idempotency, hour logs, project postings, upcoming hint | unit tests for materialization & deletion memory |
33: | 6 | `feature/recurring` | `06-RECURRING-AND-DEBTS` | bills/subscriptions/debts, due list, mark-paid, pause, archive-account pause warning | unit + component |
34: | 7 | `feature/budgets` | `07-BUDGETS` | budgets CRUD, progress selectors UI, archived-category handling | unit + component |
35: | 8 | `feature/dashboard` | `08-DASHBOARD`, `00-SCREEN-MAP` | 5 tabs with new icons, home screen list, quick add, due mark-paid | component; remove `explore` |
36: | 9 | `feature/analysis` | `09-ANALYSIS` | install chart-kit + skill, 6-period trend, category breakdown, empty state | chart data-model tests; manual device chart pass |
37: | 10 | `feature/settings-export` | `10-SETTINGS`, `11-EXPORT` | profile, accounts screen, categories screen, app lock, JSON + CSV export/share | unit tests for serializer; manual share-sheet pass |
38: | 11 | `feature/e2e` | `12-ACCESSIBILITY-AND-TESTS` | three Maestro flows on a development build, accessibility pass, polish | Maestro green on dev build |
39: 
40: Notes:
41: 
42: - **Git bootstrap (pending approval).** `main` has zero commits and `dev` is
43:   unborn. The one-time sequence in
44:   [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md) puts the first commit on `main` and
45:   creates `dev` from it. Confirm before running; nothing is committed yet.
46: - The 3 Maestro flows are authored right after step 4 (transactions) lands,
47:   because each needs expense entry:
48:   1. add an expense and see totals update on the dashboard;
49:   2. switch language and verify digits/labels + restart prompt;
50:   3. post a salary and see it in income totals.
51:   Running them needs a development build (not Expo Go) with Maestro installed.
52: - Step 1 comes before step 2 because theme/font/settings persistence is needed
53:   by every later screen. It may start only after git bootstrap.
54: 
55: ---
56: 
57: ## Prerequisites and missing assets
58: 
59: ### Packages
60: 
61: | Need | Where used | Action | Notes |
62: | --- | --- | --- | --- |
63: | `@react-native-async-storage/async-storage` | all persistence | `pnpm expo install @react-native-async-storage/async-storage` | SDK 58 bundles `2.2.0` (verified in `bundledNativeModules.json`). Not installed yet. |
64: | `react-native-chart-kit` | analysis | `pnpm add react-native-chart-kit@7` (exact) and add to Jest `transformIgnorePatterns` | `7.0.4` MIT; peers `react ≥19.1`, `react-native ≥0.81`, `react-native-svg 15.12–16` all satisfied by 19.3.0 / 0.88.2 / 15.16.0. Transitive `paths-js@0.4.11` (pure JS). No native module → Expo Go still runs. |
65: | chart-kit skill | agent guidance | `npx skills add chart-kit/react-native-chart-kit` (project-local, committed) | Repo contains `skills/react-native-chart-kit/SKILL.md`; approved to commit. |
66: | `expo-sharing` | export share sheet | `pnpm expo install expo-sharing` | Bundled `~58.0.24`. |
67: | `expo-file-system` | export temp file | `pnpm expo install expo-file-system` | Bundled `~58.0.18`. Write to cache, delete after share. |
68: | `expo-local-authentication` | app lock | `pnpm expo install expo-local-authentication` | Verify in bundled list at install time; adds Face ID permission text to `app.json`. |
69: | Vazirmatn font | appearance | download OFL font file(s), add `assets/fonts/`, load via existing `expo-font` | No font assets currently in `assets/`. |
70: | `expo-updates` (optional) | RTL restart action | not required; if absent use manual close/reopen prompt | Do not add unless the restart UX demands it; adding it changes native build config. |
71: 
72: Install rules: Expo SDK modules via `pnpm expo install`; each dependency in its
73: own `📦 NEW:` commit; run `pnpm exec expo-doctor` and `pnpm audit --prod`
74: afterwards (see [`security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md`](./security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md)).
75: 
76: ### Assets
77: 
78: | Asset | State | Needed |
79: | --- | --- | --- |
80: | Tab icons | only `assets/images/tabIcons/home.png` and `explore.png` (± @2x/@3x) exist | Add `expenses`, `incomes`, `analysis`, `settings` sets (1x/2x/3x PNG template icons), keep `home`, delete `explore` |
81: | Persian font | none in `assets/` | Bundle Vazirmatn (SIL OFL) + license file |
82: | App icon / splash | Expo template defaults | Not in scope for v1; fine for dev |
83: 
84: ### Existing gaps to fix in early steps
85: 
86: - `src/lib/i18n/formatters.ts` picks the calendar from locale → must take an
87:   explicit `calendar` parameter (D10, `LOCALIZATION.md`). Fix in
88:   `feature/finance-core`.
89: - `src/components/app-tabs.tsx` and `app-tabs.web.tsx` have 2 tabs
90:   (`index`, `explore`) → 5 tabs in step 8.
91: - `src/app/_layout.tsx` gates on auth session → gate on
92:   `onboardingComplete` / ledger load in step 3; keep auth routes unmounted
93:   (files remain for backend phase).
94: - Auth mock stores plaintext passwords in memory — dev stub only; never persist.
95: - `src/app/(tabs)/explore.tsx` and related demo components removed in step 8.
96: 
97: ---
98: 
99: ## Risks and watch items
100: 
101: | Risk | Mitigation |
102: | --- | --- |
103: | Wrong calendar leaks through Intl defaults | All period math takes `calendar` explicitly; unit tests cover both calendars incl. Jalali leap years and month-end clamping. |
104: | Charts overflow at 200% font scale / Persian digits | Compact axis formatter using locale digits; hide y labels if needed; manual device pass at 200%. |
105: | Chart-kit Jest transform issues | Add package to `transformIgnorePatterns`; test the data we pass to charts, mock the chart components only if SVG rendering fails in Jest. |
106: | Salary double-post or re-post after delete | Unique `(jobId, periodKey)` + `job.postedPeriodKeys` memory; unit tests cover repeated loads, clock advance, deletion, and app restart. |
107: | Recurring backlog/overflow | Single `currentDueDate` pointer; mark-paid advances one occurrence; overdue is one item per rule. |
108: | Plaintext AsyncStorage | Accepted residual risk documented in `03-DATA-AT-REST.md`; app lock + `android.allowBackup: false`; no passwords/tokens stored on device. |
109: | RTL requires restart | Explicit restart prompt; direction never flips silently mid-session; tests assert prompt appears on direction-changing language switch. |
110: | Transfer legs corrupting totals | Single selector module excluding transfer/adjustment/principal; fixture tests include transfer + adjustment + debt interleaving and assert totals. |
111: | Scope creep | Specs are closed; new ideas go to a decision entry + new spec, not into an in-flight branch. |
112: 
113: ---
114: 
115: ## Definition of done per branch
116: 
117: - Spec section and every AC in it satisfied with the verification method named.
118: - `pnpm typecheck`, `pnpm lint`, `pnpm test` clean; `pnpm exec expo-doctor` clean
119:   for dependency/config changes; `pnpm audit --prod` clean.
120: - Security docs applicable to the change ticked; clean-code checklist ticked.
121: - Fixtures cover populated, empty, long-text, RTL, negative/large where relevant.
122: - Commits single-concern, conventional prefix, under 72-char header.
123: - Feature `README.md` updated with final mock field list (per pipeline).

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\00-SCREEN-MAP.md"
}
```

Read file D:\_Development\hesabak\docs\specs\00-SCREEN-MAP.md, lines 1-184
1: # Spec 00 — Screen Map and Navigation
2: 
3: Routes, tabs, icons, and navigation rules for v1. Every route is a thin
4: re-export; screens live in `src/features/<feature>/screens/`
5: (see [`ARCHITECTURE.md`](../ARCHITECTURE.md)).
6: 
7: ---
8: 
9: ## Scope
10: 
11: ### In scope
12: 
13: - Root routing: onboarding gate vs main app; auth routes unmounted (D08).
14: - 5 bottom tabs replacing the starter `home` + `explore` pair:
15:   **Home, Expenses, Incomes, Analysis, Settings**.
16: - Detail/modal stack routes for transactions, accounts, categories, budgets,
17:   recurring rules, jobs, and hour logs.
18: - Tab icon assets (4 new sets + existing `home`; delete `explore` assets).
19: - Web tab bar kept building; no web feature work (D39j).
20: 
21: ### Out of scope
22: 
23: - Auth login/signup navigation (D08 — files stay, unmounted).
24: - Deep links / universal links (Expo Router `scheme` stays `hesabak`; no
25:   marketing link handling).
26: - Nested tab stacks (each tab's root is a screen; detail screens are pushed on
27:   the root stack).
28: - New navigation libraries.
29: 
30: ---
31: 
32: ## Route map
33: 
34: ```
35: src/app/_layout.tsx                       root: onboarding gate → Stack
36: src/app/(onboarding)/_layout.tsx
37: src/app/(onboarding)/language.tsx
38: src/app/(onboarding)/calendar.tsx
39: src/app/(onboarding)/currency.tsx
40: src/app/(onboarding)/account.tsx
41: src/app/(tabs)/_layout.tsx                → components/app-tabs (native) / app-tabs.web
42: src/app/(tabs)/index.tsx                  → Home (dashboard)
43: src/app/(tabs)/expenses.tsx               → Expenses tab
44: src/app/(tabs)/incomes.tsx                → Incomes tab
45: src/app/(tabs)/analysis.tsx               → Analysis tab
46: src/app/(tabs)/settings.tsx               → Settings tab
47: src/app/transactions/new.tsx              → add expense/income/transfer/adjustment (params: kind)
48: src/app/transactions/[id].tsx             → edit/delete transaction
49: src/app/accounts/index.tsx                → Accounts list (also reachable from Settings)
50: src/app/accounts/[id].tsx                 → account history, opening balance, adjustment, archive
51: src/app/categories.tsx                    → Categories management
52: src/app/budgets.tsx                       → Budgets management
53: src/app/recurring/index.tsx               → All recurring rules + due list
54: src/app/recurring/new.tsx                 → create rule
55: src/app/recurring/[id].tsx                → rule detail, edit, pause, mark paid
56: src/app/jobs/index.tsx                    → jobs list
57: src/app/jobs/new.tsx                      → create job
58: src/app/jobs/[id].tsx                     → job detail, postings, mark complete
59: src/app/hours/new.tsx                     → log hours for an hourly job
60: ```
61: 
62: - `transactions/new` and create/edit forms may be presented as modals on native
63:   and as pages on web (Expo Router `Stack.Screen options={{ presentation: 'modal' }}`
64:   on native; same route file).
65: - Background of root `(auth)` group: login/signup route files remain on disk for
66:   the backend phase but are not registered in the root navigator and are not
67:   reachable by any link or redirect in v1. Ensure a direct attempt to navigate
68:   to them cannot bypass the onboarding/app gate.
69: - Until `ledger.onboardingComplete` is true (or no ledger exists), the root
70:   stack shows only `(onboarding)`. After completion, only `(tabs)` + detail
71:   routes. Storage error shows a dedicated error screen (no silent reset).
72: 
73: ---
74: 
75: ## Tabs
76: 
77: | Order | Route | Label key | Icon asset (`assets/images/tabIcons/`) | Content |
78: | --- | --- | --- | --- | --- |
79: | 1 | `index` | `tabs.home` | `home.png` (+ `@2x`, `@3x`) — exists | Dashboard (`specs/08`) |
80: | 2 | `expenses` | `tabs.expenses` | `expenses.png` (+2x/3x) — **to add** | Expense list, bills/subscriptions payable, add expense (`specs/04`, `06`) |
81: | 3 | `incomes` | `tabs.incomes` | `incomes.png` (+2x/3x) — **to add** | Income list, jobs, salary hints, add income (`specs/04`, `05`) |
82: | 4 | `analysis` | `tabs.analysis` | `analysis.png` (+2x/3x) — **to add** | Charts (`specs/09`) |
83: | 5 | `settings` | `tabs.settings` | `settings.png` (+2x/3x) — **to add** | Settings (`specs/10`) |
84: 
85: - Implemented with `expo-router/native-tabs` `NativeTabs` + `NativeTabs.Trigger`
86:   as the starter does; icons use `renderingMode="template"` tinted from theme
87:   colors so light/dark work.
88: - Web uses `src/components/app-tabs.web.tsx` with 5 entries matching the same
89:   routes and labels; layout uses logical spacing for RTL.
90: - `tabs.explore` key and `explore` assets removed; `(tabs)/explore.tsx` deleted.
91: - Tab labels translated; icons come from `assets`, never remote URLs.
92: 
93: ### Where each feature is entered
94: 
95: | Feature | Entry points |
96: | --- | --- |
97: | Add expense | Expenses tab FAB / Dashboard quick-add / Home budget cards |
98: | Add income | Incomes tab FAB / Dashboard quick-add |
99: | Transfer / adjustment | Expense or income form has type switch? No — "New transaction" sheet on quick-add offers Expense, Income, Transfer, Adjustment; account detail offers Adjustment; accounts screen offers Transfer |
100: | Budgets | Dashboard budget cards → Budgets screen; Settings → Budgets |
101: | Recurring rules | Expenses tab (payable) / Incomes tab (receivable) section → rule list/detail; Dashboard due items → rule detail/mark paid |
102: | Jobs | Incomes tab → Jobs; Settings? (no) |
103: | Accounts | Settings → Accounts; Dashboard account row → account detail |
104: | Categories | Settings → Categories |
105: | Export | Settings → Export |
106: | Analysis | Analysis tab |
107: 
108: ---
109: 
110: ## Screen conventions
111: 
112: - Tab root screens render their own header/title (translated) respecting safe
113:   areas; detail routes show a native header with translated title and back
114:   button (logical direction via `I18nManager`).
115: - Every screen has loading, empty, and error states where data is read; error
116:   copy goes through `t()`.
117: - Touch targets ≥ 44 pt; text scales to 200% without clipping (see
118:   `12-ACCESSIBILITY-AND-TESTS.md`).
119: - Direction comes from the locale context; no component sets `direction`
120:   manually except at the app root.
121: 
122: ---
123: 
124: ## Acceptance criteria
125: 
126: - **AC-1** *(component, manual)* — Root renders onboarding while
127:   `onboardingComplete` is false / no ledger, and the tab app once complete; the
128:   auth group is unreachable.
129: - **AC-2** *(component)* — Bottom tab bar shows exactly 5 tabs in order Home,
130:   Expenses, Incomes, Analysis, Settings with translated labels.
131: - **AC-3** *(manual)* — Each tab icon renders in light and dark mode from the
132:   bundled asset; `explore` route, label key, and assets no longer exist.
133: - **AC-4** *(component)* — Each detail route re-exports the feature screen and
134:   carries only route param parsing in the route file.
135: - **AC-5** *(manual)* — Every route in the map above opens and returns to its
136:   parent tab; no dead links; RTL layout mirrors correctly with Persian labels.
137: - **AC-6** *(manual, unit for dictionary)* — Web tab bar lists the same 5 routes
138:   and builds without type errors; web is otherwise untested.
139: 
140: ---
141: 
142: ## Mock fields consumed
143: 
144: None directly; each screen's spec lists its fields. Navigation consumes
145: `ledger.onboardingComplete` and storage load status.
146: 
147: ---
148: 
149: ## Edge cases
150: 
151: - Ledger missing vs ledger corrupt (error screen with retry — never bounce to
152:   onboarding).
153: - Onboarding started but incomplete (e.g. app killed on step 3): resumes at
154:   first incomplete step with previously chosen language/calendar prefilled.
155: - 320 pt wide screen: 5 tabs still show labels (native tab bar handles safe
156:   area); long Persian labels must not truncate unreadably.
157: - 200% font scale on tab labels.
158: - RTL back button and tab ordering.
159: - Storage loading state at root: do not flash onboarding before the ledger read
160:   resolves.
161: 
162: ---
163: 
164: ## Test mapping
165: 
166: - Root routing test (`_layout` / gate hook): AC-1, incomplete onboarding.
167: - Tab bar component test (mock platform tabs if needed): AC-2, labels in fa/en.
168: - Screen-map lint/manual: AC-3, AC-4, AC-5, AC-6.
169: 
170: ---
171: 
172: ## Tasks
173: 
174: - [ ] Root gate + onboarding route group + detail routes (skeleton screens
175:       re-exporting feature screens as they land).
176: - [ ] Add 4 tab icon sets; remove explore assets and route/key.
177: - [ ] 5-tab `app-tabs.tsx` and `app-tabs.web.tsx`.
178: - [ ] Dictionary keys for new tab labels and route titles.
179: - [ ] Tests per mapping.
180: 
181: ## References
182: 
183: - [`ARCHITECTURE.md`](../ARCHITECTURE.md), [`DECISIONS.md`](../DECISIONS.md)
184:   (D08, D39j, D39k), `specs/01`, `specs/08`, `specs/10`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\02-APPEARANCE.md"
}
```

Read file D:\_Development\hesabak\docs\specs\02-APPEARANCE.md, lines 1-206
1: # Spec 02 — Appearance and Display Settings
2: 
3: Theme, font, language, Rial display, and direction restart. Branch:
4: `feature/appearance` (step 1). Persists through the settings slice of the ledger
5: repository (see `DATA_MODEL.md`), so it introduces the AsyncStorage dependency
6: and the settings read/write path early.
7: 
8: ---
9: 
10: ## Scope
11: 
12: ### In scope
13: 
14: - **Theme:** `system | light | dark` (default `system`), applied app-wide:
15:   gluestack provider mode, Expo Router navigation theme, status bar, and
16:   semantic color tokens. `system` follows the OS appearance live.
17: - **Font:** one bundled Persian/Latin font (Vazirmatn, SIL OFL; asset + license
18:   committed in `assets/fonts/`) applied app-wide; **font size** setting
19:   `small | medium | large` (default `medium`), implemented as a typography scale
20:   multiplier (proposed 0.9 / 1.0 / 1.15) composed with OS font scaling, so 200%
21:   system scale still works.
22: - **Language:** `fa` (RTL) / `en` (LTR), switchable from Settings. Labels and
23:   digits update immediately; persistence to settings.
24: - **Direction restart prompt:** if switching language flips layout direction,
25:   show a blocking prompt explaining that right-to-left/left-to-right layout needs
26:   a restart, with **Restart now** and **Later**. Direction is applied at launch
27:   from `I18nManager.forceRTL(locale === 'fa')` + `allowRTL(true)`.
28: - **Rial display toggle:** `currencyDisplay: toman | rial` (default `toman`).
29:   Display only: every formatted amount renders ×10 with the Rial label when
30:   enabled; all inputs, storage, exports stay Toman (D23).
31: - Persistence: `updateSettings(patch)` via repository; optimistic UI with error
32:   rollback and translated error message if the write fails.
33: - New translation keys and tests.
34: 
35: ### Out of scope
36: 
37: - Encryption, PIN app lock (spec 10).
38: - Font-family picker, custom fonts, downloadable fonts.
39: - Multiple accent themes, high-contrast theme, pure-black override beyond the
40:   existing dark tokens.
41: - Rial input, rounding, or conversion.
42: - Live direction flipping without restart.
43: - Saving language choice on the auth screens (unmounted).
44: 
45: ---
46: 
47: ## User stories
48: 
49: - As a dark-mode user, I want the app to follow my phone by default and let me
50:   force light or dark.
51: - As a Persian reader, I want a proper Persian font and larger text without
52:   clipping.
53: - As a bilingual user, I want to switch the interface language without changing
54:   my calendar or totals, and be told clearly when a restart is needed.
55: - As someone who thinks in Rial, I want to see Rial everywhere without changing
56:   what I type.
57: 
58: ---
59: 
60: ## Data touched
61: 
62: `Settings` fields (all persisted, all with defaults before first write):
63: 
64: ```ts
65: type AppearancePatch = Partial<Pick<Settings,
66:   'theme' | 'fontScale' | 'language' | 'currencyDisplay'
67: >>;
68: ```
69: 
70: - Reads: `settings` from `LedgerData` (context/provider at root).
71: - Before a ledger exists (onboarding), in-memory defaults apply: theme `system`,
72:   font scale `medium`, currency display `toman`; language comes from the
73:   onboarding draft/provider.
74: - No other entity is modified by any appearance setting.
75: 
76: ---
77: 
78: ## Screens and controls
79: 
80: - **Settings → Appearance section** (within `specs/10-SETTINGS.md`):
81:   - Theme segmented control: System / Light / Dark.
82:   - Font size: Small / Medium / Large (sample text preview).
83:   - Language: فارسی / English.
84:   - Currency display: Toman / Rial toggle with helper line "Display only —
85:     amounts are entered in Toman".
86: - **Restart prompt** (modal dialog): title, one-sentence reason, actions
87:   **Restart now** and **Later**. Native: if `expo-updates` is available call
88:   `reloadAsync()`, otherwise explain "Close and reopen the app to finish" with
89:   an OK action. Web: `window.location.reload()` (best-effort). Dismissing
90:   ("Later") keeps the new language strings in the old direction until the next
91:   launch; direction is always derived at launch from the stored language.
92: - **Root providers:** appearance context provides `theme`, `fontScale`, `t`,
93:   `locale`, `isRtl`, `currencyDisplay`, and formatters bound to
94:   `ledger.calendar` (once finance core lands). Screens consume hooks only.
95: 
96: ---
97: 
98: ## Rules and edge cases
99: 
100: - Switching language updates dictionary, digits, month/date labels immediately.
101:   It never changes `ledger.calendar`, transaction dates, period boundaries,
102:   budgets, or totals (D10).
103: - Prompt appears only when RTL-ness changes (`fa ↔ en`). Web may prompt too or
104:   apply `dir` immediately if the platform supports it; native always prompts.
105: - On launch: set `I18nManager.forceRTL/allowRTL` from stored language before
106:   rendering; do not call forceRTL during a live session.
107: - Theme `system` listens to OS scheme changes; forced themes ignore OS changes.
108: - All colors come from semantic tokens in `src/global.css` / theme constants;
109:   no hardcoded hex in components (existing theme colors extended as needed for
110:   light/dark AA contrast).
111: - Font: root loads Vazirmatn via `expo-font`; until loaded, hold the splash (no
112:   flash of fallback). If loading fails, fall back to system font and continue
113:   (log-free, no crash).
114: - Font scale affects typography tokens; layout uses wrap/flexible heights so
115:   200% OS scale plus `large` does not clip.
116: - Rial display: every amount uses `formatCurrency(value, locale, display)` (or
117:   equivalent bound formatter). Charts axis labels use the same compact
118:   formatter. Inputs keep showing/entering Toman with label "تومان/Toman".
119: - Persistence failure: revert the optimistic setting and show translated error.
120: - Language selection before onboarding completion (step 1) is part of the
121:   onboarding draft, not settings; after completion it writes settings.
122: 
123: ---
124: 
125: ## Acceptance criteria
126: 
127: - **AC-1** *(unit/component)* — Defaults are `theme: system`, `fontScale:
128:   medium`, `currencyDisplay: toman`; language follows stored settings, else
129:   device detection `fa` → `fa` else `en`.
130: - **AC-2** *(component)* — Changing theme updates gluestack mode, router theme,
131:   and status bar; `system` follows `useColorScheme()` changes.
132: - **AC-3** *(component/manual)* — Font scale changes typography across screens;
133:   at OS 200% plus `large`, labels and buttons wrap without clipping on a 320 pt
134:   screen.
135: - **AC-4** *(component)* — Changing language updates all visible strings and
136:   digit formatting immediately and persists to `settings.language`.
137: - **AC-5** *(component)* — Direction-flipping language change opens the restart
138:   prompt; "Later" persists the language without live direction flip; next
139:   launch applies `forceRTL` from stored language.
140: - **AC-6** *(unit)* — Direction at launch is derived only from `locale ===
141:   'fa'`; no component calls `I18nManager.forceRTL` during render.
142: - **AC-7** *(unit/component)* — Enabling Rial multiplies displayed amounts by 10
143:   with Rial labels everywhere formatted values appear; stored values and input
144:   fields remain Toman; disabling restores exact Toman display.
145: - **AC-8** *(unit)* — Setting write failure reverts the optimistic value and
146:   surfaces a translated error.
147: - **AC-9** *(unit)* — New keys exist in both `en.ts` and `fa.ts`; Vazirmatn
148:   font asset and its OFL license are present and loaded via `expo-font`.
149: 
150: ---
151: 
152: ## Mock fields consumed
153: 
154: `Settings.theme`, `Settings.fontScale`, `Settings.language`,
155: `Settings.currencyDisplay`; `Ledger.calendar` (for formatter binding).
156: Fixtures: settings subsets for each combination (light/dark, fa/en, toman/rial).
157: 
158: ---
159: 
160: ## Edge cases
161: 
162: - Switch language then kill app before restart: next launch must apply stored
163:   language and its direction consistently.
164: - Switching fa→en→fa quickly: only the last stored value matters on launch;
165:   prompt shown once per change when direction differs.
166: - Rial toggle while viewing charts / budgets / negative amounts: labels and
167:   grouping follow locale; negative sign from Intl; no precision loss (integer
168:   ×10 stays exact).
169: - Large values in Rial (`۹٬۹۹۹٬۹۹۹٬۹۹۰٬۰۰۰` style) wrap, not clip.
170: - Font load failure.
171: - Theme change during modal / prompt open.
172: - Both light and dark contrast on accent colors for over-budget state.
173: 
174: ---
175: 
176: ## Security notes
177: 
178: - None sensitive: preferences only, stored in AsyncStorage per
179:   `03-DATA-AT-REST.md`. No secrets, no network, no logging of amounts.
180: 
181: ## Test mapping
182: 
183: - formatter/locale provider unit tests: AC-1, AC-6, AC-7.
184: - settings hook/repository tests: AC-4, AC-5, AC-8.
185: - appearance screen/context component tests: AC-2, AC-3, AC-5.
186: - dictionary + asset presence test: AC-9.
187: 
188: ---
189: 
190: ## Tasks
191: 
192: - [ ] Install `@react-native-async-storage/async-storage`; settings repository
193:       load/update with defaults and error result.
194: - [ ] Settings/appearance context provider at root; remove direct
195:       `useColorScheme` wiring in `_layout.tsx`; bind navigation + gluestack
196:       theme.
197: - [ ] Bundle Vazirmatn + license; load with `expo-font`; typography scale tokens.
198: - [ ] Language switch + direction launch logic + restart prompt.
199: - [ ] Rial display formatter wiring + toggle setting.
200: - [ ] Translation keys; tests per mapping.
201: 
202: ## References
203: 
204: - [`LOCALIZATION.md`](../LOCALIZATION.md), [`DATA_MODEL.md`](../DATA_MODEL.md),
205:   [`DECISIONS.md`](../DECISIONS.md) (D04, D10, D12, D23, D37, D39e),
206:   `specs/10-SETTINGS.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\DECISIONS.md"
}
```

Read file D:\_Development\hesabak\docs\DECISIONS.md, lines 1-83
1: # Decision Log
2: 
3: Record of every settled product and engineering decision from the grilling
4: rounds and earlier tooling decisions. **Status** is `accepted` unless marked
5: `superseded`. When a decision changes, add a new entry that cites the old one;
6: never rewrite history in this file — specs and code follow the latest accepted
7: entry.
8: 
9: Sources: `Qn` = grilling question round; `E` = earlier settled choice before the
10: grilling rounds.
11: 
12: ---
13: 
14: ## Decision log
15: 
16: | ID | Source | Decision | Consequence / supersedes |
17: | --- | --- | --- | --- |
18: | D01 | E | Tests: Jest 30 + `jest-expo` + `@testing-library/react-native` v14 for unit/component; Maestro for native E2E. | No Vitest, no Playwright, no `react-test-renderer`. |
19: | D02 | E | Tests use typed fixtures behind a repository interface; `EXPO_PUBLIC_API_MODE` chooses `mock` (default) or `live`. | Screens never import fixtures or mock repositories directly. |
20: | D03 | E | Persistence uses AsyncStorage behind the repository interface. | No SQLite, no memory-only store. See D12 for security posture. |
21: | D04 | E | i18n uses typed dictionaries (`en.ts`, `fa.ts`, `useT()`/`useI18n()`) with `expo-localization`; no i18next. | Keys must exist in both dictionaries; tests enforce parity. |
22: | D05 | E | Canonical money unit is integer Toman. | No floating point, no minor-unit decimals; see D23 for Rial display. |
23: | D06 | E | Git: `dev` integrates, `main` is release-only; features on `feature/<slug>` merged to `dev`; never push to `main` without explicit approval. | Bootstrap commit approval still pending. |
24: | D07 | Q1 | Multiple accounts, each with its own balance. | Supersedes the earlier single-ledger recommendation. Onboarding must create one account; transfers become real. See D13, D14. |
25: | D08 | Q2 | No login gate in v1: single local profile with a display name. Auth screens stay in the repo unmounted for the backend phase. | No password storage in v1. "Change account info" becomes "edit profile". |
26: | D09 | Q3 | One recurring entity with `kind: bill \| debt \| subscription` and a direction plus counterparty. Marking paid generates a transaction; the rule itself never contributes to totals. | Single source of truth for money movement; no double counting. |
27: | D10 | Q4 | One canonical calendar per ledger, fixed at onboarding (Jalali default for `fa`, Gregorian for `en`). Language changes labels and digits only. | Supersedes "language drives calendar". Period boundaries, budgets, and totals must not change on language switch. Requires refactor of existing `formatDate` (see `LOCALIZATION.md`). |
28: | D11 | Q5 | One currency per ledger, default Toman (`تومان`), chosen at onboarding; no conversion; mixed-currency transactions rejected. | Currency field exists in ledger but has one valid value in v1. |
29: | D12 | Q8 | Ledger stored as plaintext JSON in AsyncStorage plus a biometric/passcode app lock. Residual risk documented; encryption deferred. | See `security/03-DATA-AT-REST.md` accepted exception. App lock rules in D37. |
30: | D13 | Q10, Q21 | A transfer is **two linked transaction legs** sharing a `transferId`: an `out` leg on the source account and an `in` leg on the destination account. Both are excluded from income, expense, net, budgets, and category analysis. Editing or deleting one leg edits/deletes the other. Source ≠ destination. | Supersedes the single-transfer-record recommendation. Only visible in account histories / last transactions. |
31: | D14 | Q11, Q7 | Accounts have types `cash \| bank \| card`, require an opening balance at creation, allow negative balances (shown distinctly), and can only be **archived** once they have transactions. Archived accounts stay in history, are hidden from pickers, and do not count in total balance. | Total balance = sum of active accounts. Savings type deferred. |
32: | D15 | Q6, Q34 | Categories: seeded bilingual defaults (name resolved by translation key) plus user-created custom categories stored as typed names and never translated. Separate expense and income sets. Archive only, never hard-delete. Archived categories hidden from all pickers, retained on history and existing budgets with a marker; no new budget can target them. | Seeded ids are stable (`expense:food`, …); exact strings live in dictionaries. |
33: | D16 | Q7, Q15 | Budgets: one overall budget per period **and** optional per-category budgets. Periods `daily \| weekly \| monthly` from the canonical calendar (Jalali week starts Saturday; Gregorian week starts Monday). No rollover. Per-category budgets are independent of the overall budget. Visual over-budget state only (no notifications). Budgets count expenses only. | Budget matching period type is shown on the dashboard for the selected day/week/month. |
34: | D17 | Q9, Q36 | v1 excludes: receipt photos/attachments, push reminders, cloud sync/multi-device, import UI, bank integration, split expenses, camera, file picker, notifications, real Excel writer. | Export is JSON + CSV only (D26). |
35: | D18 | Q12, Q22 | Debt payment is one `debt_payment` transaction carrying `principal` and `interest`. Principal is excluded from expense totals; interest counts as expense (payable) or income (receivable, default). No amortization schedule or rate modeling. Partial payments allowed; remaining = `principalTotal − Σ paid principal`. | Interest needs a category (`categoryId` on rule, may be null → uncategorized analysis). |
36: | D19 | Q13 | Salary is owned by **jobs**; `salary` is removed from recurring kinds. Recurring kinds are `bill \| debt \| subscription`. | Supersedes Q3's `salary` kind. Jobs are the only salary source. |
37: | D20 | Q13, Q14, Q23 | Jobs support multiple concurrent jobs, kinds `hourly \| weekly \| monthly \| project`, gross amounts only (no tax modeling), no rate-history table. Rate changes affect future postings only; each transaction stores its own amount. | Weekly/monthly auto-post; hourly logs hours; project allows partial postings until marked complete. |
38: | D21 | Q15 | Expense totals for budgets and analysis include expense transactions and debt interest only; never transfers, adjustments, income, or debt principal. | Aggregate definitions live in `DATA_MODEL.md`. |
39: | D22 | Q16 | Dashboard content is exactly the ordered list in `specs/08-DASHBOARD.md`. | No charts on the dashboard. |
40: | D23 | Q24 | Rial toggle is **display-only**: all inputs are Toman; Rial = Toman × 10; formatting changes everywhere display is rendered. No rounding, no Rial input. | Exports stay canonical Toman with ASCII digits. |
41: | D24 | Q25 | Recurring rules: cadences `daily \| weekly \| monthly \| yearly` with positive integer interval, optional end date, pause/resume, one overdue item per rule (no backlog), marking paid settles exactly one occurrence and advances the pointer. | Occurrence tracking uses a single `currentDueDate` pointer per rule. |
42: | D25 | Q26 | Accounts are managed in Settings → Accounts. Opening balance is editable only while the account has zero transactions. | Corrections after that use an adjustment transaction (D38). |
43: | D26 | Q27, Q36 | Export = JSON full backup + CSV transactions only, delivered via the share sheet. No Excel writer (xlsx rejected), no import UI. | Excel opens the CSV. See `specs/11-EXPORT.md`. |
44: | D27 | Q28, Q29 | Jalali/Gregorian date picker is one shared modal with three `@expo/ui` pickers (year/month/day) driven by our own calendar helpers; no third-party date-picker library. | No chart library except D28. |
45: | D28 | Q40 | Chart library is **`react-native-chart-kit@7`** (MIT, import from `react-native-chart-kit/v2`), plus its skill installed project-local and committed (`npx skills add chart-kit/react-native-chart-kit`). | Supersedes Q28 "plain SVG only" and Q35's livechart (rejected: Skia, native-only, no bars, kills Expo Go). No Skia dependency. |
46: | D29 | Q41 | Charts live only on the Analysis screen (6-period income vs expense trend + category breakdown). Dashboard keeps numbers and plain budget bars. | No pie/donut, no dashboard chart. |
47: | D30 | Q30 | Accessibility merge gates: labels/roles on every control, 200% font scale without clipping, AA contrast, one screen-reader pass per feature. Formal audit deferred. | Applies to every feature spec. |
48: | D31 | Q31 | Testing bar: Jest/RNTL gate on every branch. Three Maestro flows added after the transactions feature lands, run on a development build. | Flows: add expense → dashboard; switch language; post salary. |
49: | D32 | Q32 | Every recurring rule binds a required account at creation (default first active account). Mark-paid never asks for an account. Archiving the bound account pauses its rules with a visible warning. | Rule's account cannot be archived silently; warning shown in accounts screen. |
50: | D33 | Q33 | Manual transactions may not be future-dated (date ≤ today). Future money is modeled only by recurring rules and upcoming salary hints. | Validation error at boundary. |
51: | D34 | Q34 | See D15. Budgets targeting a category that is later archived keep working with an archived marker; new budgets cannot pick archived categories. | Already covered. |
52: | D35 | Q35 | livechart/Skia route rejected. | Superseded by D28. |
53: | D36 | Q37 | Salary timing: each weekly/monthly job has a payday (weekday for weekly, day-of-month 1–31 for monthly, clamped to the last day of short months). The salary transaction is materialized when the app loads on or after that payday, once per period, dated on the payday. Before payday only a non-counting "upcoming salary" hint is shown. | Idempotency key: `jobId + periodKey`; the job stores `postedPeriodKeys` so deleting the posted transaction never causes a re-post. |
54: | D37 | Q38 | App lock: biometric or device-credential gate on cold start and after the app has been in the background ≥ 60 seconds; device passcode fallback; settings toggle to disable. | Never falls back to an unlocked app. Uses `expo-local-authentication` (to install). |
55: | D38 | Q39 | Adjustments are a dedicated transaction type with a signed integer amount on one account, excluded from income, expense, budgets, and analysis; created from the account screen. | See D23 for excluded-type rule. |
56: | D39 | Defaults | Details I chose without a question, changeable later by adding a decision entry: | |
57: | D39a | — | Account ordering: `sortOrder` ascending, then `createdAt`. New accounts append. | |
58: | D39b | — | Seeded expense categories: food, transport, housing, bills, shopping, health, education, entertainment, gifts, other. Seeded income categories: salary, freelance, business, investment, gift, other. Stable ids `expense:<slug>` / `income:<slug>`. | Names added to `en.ts`/`fa.ts` as `categories.expense.<slug>`. |
59: | D39c | — | Transaction sorting: date descending, then `createdAt` descending. Dashboard "last 5" uses the same order. | |
60: | D39d | — | CSV columns: `date,type,amount_toman,account,category,note,transfer_id,job_id,recurring_id,principal_toman,interest_toman`; UTF-8 with BOM; ASCII digits; Toman canonical; transfer types serialized as `transfer_out`/`transfer_in`; debt rows fill both split columns. | Formula-injection prefix for free-text fields; see `specs/11-EXPORT.md`. |
61: | D39e | — | Bundled font: Vazirmatn (SIL OFL) for both scripts, single font with three size steps (`small` 0.9, `medium` 1.0, `large` 1.15 multiplier) on top of OS font scaling. No font-family picker. | Exact multiplier tuned in appearance step. |
62: | D39f | — | Hourly income rounding: `Math.round(hours × rate)` Toman. Hours allow up to two decimals, max 24 per log. | |
63: | D39g | — | Receivable debt interest counts as income; payable interest counts as expense. | Symmetric extension of Q12; flagged in D18. |
64: | D39h | — | Budgets apply from the period in which they are created onward; no historical budget backfill. Unique active budget per `(scope, categoryId, period)`. | |
65: | D39i | — | Existing device-locale detection stays: device language `fa` → `fa`, otherwise `en`. Onboarding lets the user change it before completing. | |
66: | D39j | — | V1 target platforms are iOS and Android. Web keeps building but is untested; no web-specific feature work, no Playwright. | From Q19. |
67: | D39k | — | Route/icon prerequisites: remove `explore` tab; add 4 new tab icon sets (`expenses`, `incomes`, `analysis`, `settings`, each 1x/2x/3x PNG) and reuse `home`. | Assets do not exist yet — see `ROADMAP.md`. |
68: 
69: ---
70: 
71: ## Superseded chain (quick reference)
72: 
73: | Original | Replaced by | Why |
74: | --- | --- | --- |
75: | Language drives calendar (`formatDate`) | D10 | Switching language must not change period boundaries or totals. |
76: | Single ledger recommendation | D07 | User chose multiple accounts with own balances. |
77: | Single transfer record | D13 | User chose two linked legs; `transferId` keeps them out of totals. |
78: | Recurring kind `salary` | D19 | Jobs own salary; two sources double-count. |
79: | Manual salary posting (earlier settled) | D20 + D36 | User wants salary auto-added per selected period. |
80: | `react-native-livechart` | D28 | Skia, native-only, no bars; replaced by chart-kit. |
81: | Real `.xlsx` export / "Both with Excel" | D26 | No safe npm writer; CSV opens in Excel. |
82: | Plain AsyncStorage without lock | D12 / D37 | Add local app lock while keeping plaintext storage accepted. |
83: | Charts on dashboard / plain SVG | D28 + D29 | chart-kit on Analysis only. |

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\ARCHITECTURE.md"
}
```

Read file D:\_Development\hesabak\docs\ARCHITECTURE.md, lines 1-216
1: # Architecture
2: 
3: Feature-based, with Expo Router as the only exception.
4: 
5: Expo Router derives routes from the file tree, so `src/app/` cannot be organised by
6: feature without breaking navigation. The rule that resolves this:
7: 
8: > **Thin routes, fat features.** `src/app/` contains routing only. Every screen,
9: > component, hook, type, and fixture lives in `src/features/<feature>/`.
10: 
11: ---
12: 
13: ## Directory contract
14: 
15: ```
16: src/
17:   app/                        # ROUTING ONLY — file = route
18:     _layout.tsx
19:     (auth)/login.tsx          → re-exports features/auth/screens/login-screen
20:     (tabs)/index.tsx          → re-exports features/<x>/screens/<x>-screen
21:   features/
22:     auth/                     # existing auth screens — unmounted in v1 (D08)
23:       README.md               # spec: scope, AC, field list
24:       types.ts                # domain model, single source of truth
25:       schemas/                # runtime validation at the boundary
26:       api/                    # repository interface + live implementation
27:       mock/                   # fixtures + mock repository
28:       hooks/                  # feature logic, no JSX
29:       components/             # feature-private UI
30:       screens/                # composition, one per route
31:       __tests__/              # unit + component tests
32:     onboarding/               # first-run flow (docs/specs/01)
33:     appearance/               # theme/font/language/currency display (02)
34:     accounts/                 # account screens (03) — data in src/lib/finance
35:     categories/               # category screens (03)
36:     transactions/             # tx screens/forms/date picker (04)
37:     jobs/                     # jobs, hour logs, projects (05)
38:     recurring/                # bills, subscriptions, debts (06)
39:     budgets/                  # budgets (07)
40:     dashboard/                # home screen (08)
41:     analysis/                 # charts (09)
42:     settings/                 # settings, app lock, export entry (10, 11)
43:     export/                   # export UI wrappers (11)
44:   components/                 # cross-feature UI (ui/, auth/, app-lock-gate)
45:   hooks/                      # cross-feature hooks
46:   lib/
47:     auth/                     # existing mock auth (dev stub, unmounted)
48:     i18n/                     # dictionaries, provider, formatters
49:     finance/                  # v1 domain shared by all finance features:
50:       types.ts                #   LedgerData & entities (docs/DATA_MODEL.md)
51:       schemas/                #   boundary validators (pure functions)
52:       calendar/               #   Jalali/Gregorian conversion + period math
53:       selectors/              #   balances, totals, budgets, due, series
54:       export/                 #   JSON + CSV serializers
55:       api/                    #   FinanceRepository interface
56:       data/                   #   AsyncStorage implementation + migrations
57:       mock/                   #   typed fixtures for tests/dev previews
58:       __tests__/
59:     id/                       # id generation helper (planned)
60:   constants/                  # theme, config, static values
61: ```
62: 
63: Cross-feature domain types live in `src/lib/finance/` because feature folders
64: must not import each other (architecture rule below). Feature folders hold
65: screens, components, hooks, and their specs (`README.md` links
66: `docs/specs/NN-*.md` and records the final mock field list).
67: 
68: A route file looks like this and nothing more:
69: 
70: ```tsx
71: // src/app/(tabs)/wallet.tsx
72: export { default } from '@/features/wallet/screens/wallet-screen';
73: ```
74: 
75: If a route file grows past a re-export plus an optional `options` export, the logic
76: belongs in the feature.
77: 
78: ---
79: 
80: ## Import rules
81: 
82: | From | May import |
83: | --- | --- |
84: | `src/app/**` | `@/features/*/screens/*`, `@/lib/*`, `@/constants/*` |
85: | `src/features/<f>/**` | own feature, `@/lib/*`, `@/components/*`, `@/hooks/*`, `@/constants/*` |
86: | `src/components/**` | `@/lib/*`, `@/hooks/*`, `@/constants/*`, other `src/components/**` |
87: | `src/lib/**` | other `@/lib/*`, `@/constants/*` — **never** React Native UI |
88: | `src/features/<f>/types.ts` | nothing (pure types) |
89: 
90: **Forbidden:** `features/a` → `features/b`. If two features need the same thing, it
91: is not feature code — move it to `src/lib` or `src/components`.
92: 
93: Enforcement: review plus optional ESLint `no-restricted-imports`. Enable it when a
94: second feature exists.
95: 
96: ---
97: 
98: ## Layers inside a feature
99: 
100: ```
101: types.ts        ← domain model. No imports. No React.
102: schemas/        ← parse unknown → domain, or reject
103: api/            ← interface. No implementation.
104: mock/           ← implements api/ with fixtures
105: hooks/          ← calls api/, owns async state
106: components/     ← props in, JSX out. No data fetching.
107: screens/        ← composes hooks + components, handles route params
108: ```
109: 
110: Dependency direction is one-way: `screens → components → hooks → api → types`.
111: A component that fetches data is a bug; move the fetch into a hook.
112: 
113: ---
114: 
115: ## Naming
116: 
117: | Thing | Pattern | Example |
118: | --- | --- | --- |
119: | Feature folder | `kebab-case`, singular or domain noun | `features/wallet` |
120: | Screen file | `<name>-screen.tsx` | `wallet-screen.tsx` |
121: | Component file | `<name>.tsx` | `balance-card.tsx` |
122: | Hook file | `use-<name>.ts` | `use-wallet-balance.ts` |
123: | Repository | `<feature>-repository.ts` | `wallet-repository.ts` |
124: | Mock impl | `<feature>-repository.mock.ts` | `wallet-repository.mock.ts` |
125: | Test | `<subject>-test.ts(x)` | `use-wallet-balance-test.ts` |
126: | Type | `PascalCase`, no `I` prefix | `WalletTransaction` |
127: 
128: Existing files use lowercase kebab-case (`themed-text.tsx`, `auth-context.tsx`).
129: Keep that. Do not introduce `PascalCase.tsx`.
130: 
131: ---
132: 
133: ## Feature template
134: 
135: Copy this when starting a feature:
136: 
137: ```
138: src/features/<feature>/
139: ├── README.md
140: ├── types.ts
141: ├── schemas/
142: │   └── <entity>-schema.ts
143: ├── api/
144: │   └── <feature>-repository.ts
145: ├── mock/
146: │   ├── fixtures.ts
147: │   └── <feature>-repository.mock.ts
148: ├── hooks/
149: │   └── use-<thing>.ts
150: ├── components/
151: │   └── <thing>.tsx
152: ├── screens/
153: │   └── <feature>-screen.tsx
154: └── __tests__/
155:     └── <subject>-test.tsx
156: ```
157: 
158: Empty folders are not committed. Add each folder with its first real file.
159: 
160: ---
161: 
162: ## State
163: 
164: | Kind | Where |
165: | --- | --- |
166: | Server/mock data | feature hook, via repository |
167: | Screen-local UI state | the screen (`useState`) |
168: | Cross-screen session | `src/lib/auth/auth-context.tsx` pattern |
169: | Theme | `src/hooks/use-theme.ts` |
170: | Derived values | compute during render; memoise only if identity matters |
171: 
172: No global store until two features demonstrably need the same data. `React Compiler`
173: is enabled (`app.json` → `experiments.reactCompiler`), so avoid hand-written
174: memoisation unless a child's identity is load-bearing.
175: 
176: ---
177: 
178: ## Error and loading model
179: 
180: Every data read returns a discriminated result, not a thrown string:
181: 
182: ```ts
183: type Result<T> = { ok: true; data: T } | { ok: false; error: string };
184: ```
185: 
186: The existing `AuthResult` in `src/lib/auth/auth-context.tsx` is the reference. Hooks
187: expose `{ status: 'idle' | 'loading' | 'ready' | 'error', data, error }` so the screen
188: can render all four states without guessing.
189: 
190: ---
191: 
192: ## Platform-specific files
193: 
194: Metro resolves `.ios.tsx`, `.android.tsx`, `.web.tsx`, `.native.tsx` automatically.
195: The repo already uses this (`animated-icon.web.tsx`, `card/index.web.tsx`).
196: 
197: Rules:
198: 
199: - Shared behaviour lives in the base file. Platform files override the minimum.
200: - Never duplicate a component into a `.web.tsx` just to change one style.
201: - Every platform variant must satisfy the same props type.
202: 
203: ---
204: 
205: ## Adding a dependency
206: 
207: 1. For Expo SDK modules: `pnpm expo install <pkg>` — resolves the
208:    SDK-compatible version. Never `pnpm add` for an Expo-managed module.
209:    For a pure-JS npm package with no SDK entry (e.g.
210:    `react-native-chart-kit@7`): pin an exact version with
211:    `pnpm add <pkg>@<version>` after checking peers and vulnerabilities. See
212:    [`security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md`](./security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md).
213: 2. If it has native code, Expo Go will not run it. A development build is required.
214: 3. Read the SDK 58 docs for the package before use.
215: 4. Add it in its own `📦 NEW:` commit.
216: 5. Check it against [`security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md`](./security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md).

---

## Assistant

_Thinking:_

Big docs set. The app is Hesabak — local-first personal finance, Persian/English, RTL, 5 tabs. Current state very early: only auth mocked, starter home, explore. User wants plan for UI/UX design of the app, AAA friendly quality, research best design principles and modern top mobile apps & big companies.

I'm in Plan mode. Need a thorough design plan. Should read more specs (dashboard, transactions, budget, settings, etc.) to ground the plan, and check current styles/tokens/components. Also do web research on 2025/2026 mobile finance app design trends and best practices (Revolut, Monzo, Wise, Copilot Money, YNAB, Nubank, Apple HIG, Material 3 Expressive, etc.), plus Persian/RTL considerations. Context7 for libraries? We're planning UI/UX mostly; docs from Expo maybe. But the skills mention @expo/ui, expo-native-ui. Since this is a plan, can reference those. Still, could look up docs for @expo/ui universal components and expo-router native tabs via the local skill references. Let's read the skill reference files to ground implementation choices.

Also, subagents: user tagged @UI Designer, @UX Researcher. Should I spawn them? In Plan mode, can spawn subagents (read-only research). The tagged mentions might just be skill-like invocations to use those personas. Available subagents include UX Researcher and UI Designer. I could spawn them in parallel to research/plan specific aspects (e.g., UX Researcher: benchmark finance app UX patterns & IA for Hesabak; UI Designer: design system/tokens/visual language), while I read specs. Good idea to leverage. They can work in background and return results. But keep control. Let me first read core specs and current components, then spawn subagents with rich context to do research including web search? Subagents have their own tools presumably. Let's define clear tasks:

1. UX Researcher subagent: Benchmark top finance apps (Revolut, Monzo, Wise, Copilot Money, YNAB, Nubank, Rocket Money, Persian apps like Bank Mellat/Bonbast? maybe Cafebazaar finance apps), plus Apple HIG & Material 3 Expressive (2025/2026), focusing on IA, dashboard design, quick-add, tab bar, onboarding, RTL/Persian, accessibility. Output actionable UX principles and patterns for Hesabak.

2. UI Designer subagent: Research visual design systems for finance apps 2025/2026 — color, typography (Vazirmatn), spacing, elevation, data viz, dark mode, motion, tokens; propose a concrete visual language and token set for Hesabak aligned with existing stack (NativeWind 5, gluestack-ui, @expo/ui, expo-symbols, etc.). Note: stack weirdness — package.json has gluestack + nativewind + @expo/ui + react-aria. The AGENTS/skills push @expo/ui for native controls; global.css tokens exist. Read global.css first.

Let me read specs quickly: 08-DASHBOARD, 01-ONBOARDING, 04-TRANSACTIONS, 10-SETTINGS (at least sections), 09-ANALYSIS, 12-ACCESSIBILITY, and current src/global.css, app-tabs, auth screens for current visual state. Use parallel reads.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\08-DASHBOARD.md"
}
```

Read file D:\_Development\hesabak\docs\specs\08-DASHBOARD.md, lines 1-214
1: # Spec 08 — Dashboard (Home)
2: 
3: Home tab content and quick actions. Branch: `feature/dashboard`. Depends on
4: accounts, transactions, jobs, recurring, budgets, and the 5-tab navigation.
5: 
6: ---
7: 
8: ## Scope
9: 
10: ### In scope
11: 
12: The Home screen shows, **in this top-to-bottom order** (D22):
13: 
14: 1. **Total balance** across active accounts, formatted in current currency
15:    display, with negative state distinct (sign + icon/label, not colour only).
16: 2. **Per-account balances** list for active accounts (name, type, balance),
17:    tapping opens account detail. Archived accounts excluded.
18: 3. **Period switcher:** Day | Week | Month (default Month), using the canonical
19:    calendar; selection is screen-local state.
20: 4. **Income, expense, net** for the selected period (the period containing
21:    today of the selected type: today / this week / this month).
22: 5. **Budget progress cards:**
23:    - overall budget for the selected period type (if one exists), showing spent
24:      / limit, progress, status label/icon;
25:    - up to two **most-used category budgets** of the same period type per
26:      `topCategoryBudgets` (spent desc, ratio desc, createdAt asc);
27:    - when no budget of that period type exists: a "Set a budget" link/button to
28:      `/budgets`;
29:    - tapping a card opens `/budgets`.
30: 6. **Due in the next 7 days:** all recurring rules (bill/subscription/debt, both
31:    directions) with `currentDueDate ≤ today + 7` including overdue, one row per
32:    rule, ordered by due date then createdAt; row shows title, direction/kind,
33:    due/overdue localized date and day count, formatted amount, account name, and
34:    a **Mark paid** button opening the settlement sheet (spec 06).
35: 7. **Debts summary:** remaining owed by me (payable debts) and owed to me
36:    (receivable debts), formatted, each linking to `/recurring` filtered to
37:    debts. Zero debts shows nothing or a muted "No debts" row (localized).
38: 8. **Last 5 transactions:** all types, sorted date desc then createdAt desc;
39:    rows show type/icon, title/category, account, formatted amount with sign
40:    cue; tapping opens transaction detail/edit. "See all" goes to the matching
41:    tab (expense/income lists).
42: 9. **Quick add:** actions to add Expense, Income, Transfer (opens
43:    `/transactions/new?kind=…`); adjustment is only on account detail.
44: 
45: Also: loading, empty, and error states; pull-to-refresh or focus refresh from
46: repository; no charts; no upcoming salary hint (lives on Incomes tab).
47: 
48: ### Out of scope
49: 
50: - Charts (Analysis tab only — D29).
51: - Customizing dashboard widgets/order, hiding sections, drag reorder.
52: - Editing budgets inline on dashboard (links to `/budgets`).
53: - Marking a recurring item paid directly without the settlement sheet.
54: - Filters beyond the day/week/month switcher.
55: - Upcoming salary hints.
56: - Widgets/widget board, notifications.
57: 
58: ---
59: 
60: ## User stories
61: 
62: - As a user opening the app, I want my total money and each account in one
63:   glance.
64: - As a user checking my month, I want income, expense, and net for the month and
65:   how my budget is doing.
66: - As a user with a bill due tomorrow, I want to see it on Home and mark it paid.
67: - As a user who lent money or owes money, I want both directions summarized.
68: - As a user, I want a quick button to add an expense right away.
69: 
70: ---
71: 
72: ## Data touched
73: 
74: Reads selectors only (no direct transaction math in components):
75: 
76: - `totalBalance(data)` — active accounts only
77: - `accountBalances(data)` — active accounts in `sortOrder`
78: - `periodTotals(data, periodType, today, calendar)` → `{ income, expense, net,
79:   range }`
80: - `activeBudgetsForPeriod(data, periodType)` + `budgetSpent` + `budgetStatus`
81: - `topCategoryBudgets(data, today, periodType, 2)`
82: - `dueInNextDays(data, today, 7)` (includes overdue, excludes paused/completed/
83:   archived)
84: - `debtsSummary(data)` → `{ payableRemaining, receivableRemaining }`
85: - `lastTransactions(data, 5)`
86: - `materializeSalaries(data, today)` runs before selectors on load/refresh (via
87:   repository load).
88: 
89: Dashboard consumes no write methods directly except through the shared
90: settlement sheet (`settleRecurringOccurrence`).
91: 
92: ---
93: 
94: ## Layout notes
95: 
96: - Scrollable screen; sections as cards with clear headings; sticky is not
97:   required.
98: - Top card: total balance large, prominent; maybe account count.
99: - Account list can be horizontal chips or compact rows; must stay readable at
100:   200% font scale (wrap to vertical rows when needed).
101: - Period totals show three labeled figures (income positive cue, expense
102:   negative cue, net signed); translated labels.
103: - Budget cards show status text (`ok`, `at-limit`, `over-budget`) plus icon/shape
104:   and colour (never colour-only).
105: - Due rows have a 44 pt target Mark paid button; if overdue, label "Overdue
106:   (N days)" localized with Persian digits.
107: - Last 5 rows match transaction row component from spec 04.
108: - Quick-add is a visible button/FAB; presents choices Expense, Income, Transfer
109:   (translated). Ensure FAB doesn't cover the last row (bottom padding).
110: - All numbers formatted through shared formatters (locale digits, currency
111:   display toggle Toman/Rial).
112: - Direction and layout via locale; RTL mirrors rows and alignment.
113: - Safe areas top/bottom accounted for; tab bar does not overlap content.
114: 
115: ---
116: 
117: ## Edge cases
118: 
119: - No ledger? onboarding already covers; dashboard only renders with a valid
120:   ledger and ≥ 1 active account.
121: - Active accounts empty (corrupt/edge): show error-safe state; total 0 and
122:   "Add account" link.
123: - Zero transactions: totals show 0 formatted; last 5 empty state "No
124:   transactions yet" with quick-add.
125: - Selected period with no activity but budgets exist: progress 0.
126: - Day switcher selected: daily budgets used; if only monthly budget exists, show
127:   "Set a budget" or show nothing? Rule: only budgets matching selected period
128:   type; otherwise show Set a budget link.
129: - Due list empty: hide section or show muted "Nothing due in the next 7 days".
130: - Due items spanning midnight while screen open: computed on focus/refresh, not
131:   a ticking timer.
132: - Salary payday materialized on load updates income totals and last 5
133:   transactions.
134: - Very long account names/category names wrap/ellipsis; large Persian numbers
135:   wrap safely.
136: - 200% font scale: cards grow; no fixed heights; quick-add still reachable.
137: - Negative total balance distinct.
138: - Rial display toggle: all dashboard amounts follow; input sheets remain Toman.
139: 
140: ---
141: 
142: ## Acceptance criteria
143: 
144: - **AC-1** *(component)* — Home renders sections in the exact order:
145:   total balance, accounts, period switcher, period totals, budget cards,
146:   dues next 7 days, debts summary, last 5 transactions, quick add.
147: - **AC-2** *(unit/component)* — Total balance shows sum of active accounts only
148:   and negative balance is visually distinct with sign and non-colour cue.
149: - **AC-3** *(unit/component)* — Period switcher Day/Week/Month updates income,
150:   expense, and net using canonical calendar boundaries; default is Month.
151: - **AC-4** *(unit/component)* — Budget cards show overall budget and up to two
152:   category budgets for the selected period type computed by the selectors;
153:   show Set a budget when none exist.
154: - **AC-5** *(unit/component)* — Dues section shows at most one row per eligible
155:   rule due within today..today+7 including overdue, ordered by due date then
156:   createdAt; Mark paid opens the settlement sheet and completion refreshes
157:   dues, balances, totals, last 5.
158: - **AC-6** *(unit/component)* — Debt summary displays payable remaining and
159:   receivable remaining formatted, linking to the recurring debts list.
160: - **AC-7** *(unit/component)* — Last 5 transactions are all types ordered date
161:   desc then createdAt desc and open transaction detail; "See all" navigates to
162:   the matching list.
163: - **AC-8** *(component)* — Quick add offers Expense, Income, Transfer and opens
164:   the create route with the right kind; adjustment is not offered here.
165: - **AC-9** *(component)* — Loading, empty (no transactions / no dues), and error
166:   (repository failure) states render translated messages with retry.
167: - **AC-10** *(component/manual)* — RTL/LTR, light/dark, 200% font scale, 320 pt
168:   width, and Rial/Toman display pass with no clipped values and ≥ 44 pt targets.
169: - **AC-11** *(e2e — after flows)* — Maestro add-expense flow asserts the
170:   dashboard total updates after saving an expense.
171: 
172: ---
173: 
174: ## Mock fields consumed
175: 
176: No new persisted fields. Consumes fixture data and selectors above. Fixtures:
177: rich dashboard fixture (multiple accounts with negative one, budgets ok/at
178: limit/over, due today/overdue/upcoming, both debt directions, 5+ mixed
179: transactions incl. transfer/adjustment/salary), empty fixture, error mode
180: (`EXPO_PUBLIC_MOCK_ERROR=1` dev-only or repository forced error), long
181: Persian names, large amounts, non-monthly budget only.
182: 
183: ---
184: 
185: ## Security notes
186: 
187: - Read-only screen over local data; no network, no secret, no logging of
188:   balances (`08-PRIVACY-AND-LOGGING.md`). Amounts are masked from app switcher
189:   only per accepted risk (spec 10 app lock).
190: 
191: ## Test mapping
192: 
193: - selectors already tested in earlier specs; dashboard component tests cover
194:   AC-1..AC-10 with fixtures.
195: - Maestro flow references AC-11.
196: 
197: ---
198: 
199: ## Tasks
200: 
201: - [ ] Dashboard screen composition with ordered sections and subcomponents.
202: - [ ] Period switcher state + period totals selector wiring.
203: - [ ] Budget cards + dues widget + debts summary + last 5 rows + quick add.
204: - [ ] Loading/empty/error states.
205: - [ ] Replace `(tabs)/index.tsx` starter home screen contents; remove starter
206:       demo UI.
207: - [ ] Translation keys; fixtures; tests per mapping.
208: - [ ] Skin/tab icon wiring per spec 00 (step 8).
209: 
210: ## References
211: 
212: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
213:   (D07, D14, D16, D22, D23, D29, D36), `specs/04`, `specs/06`, `specs/07`,
214:   `specs/00-SCREEN-MAP.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\01-ONBOARDING.md"
}
```

Read file D:\_Development\hesabak\docs\specs\01-ONBOARDING.md, lines 1-211
1: # Spec 01 — Onboarding
2: 
3: First-run flow that creates the local ledger. Branch:
4: `feature/onboarding`. Depends on `feature/finance-core` (schema, calendar,
5: selectors) and `feature/appearance` (theme/font/language switching).
6: 
7: ---
8: 
9: ## Scope
10: 
11: ### In scope
12: 
13: - Four short steps in order:
14:   1. **Language** — `fa` (default when device language is Persian) or `en`.
15:   2. **Calendar** — confirm canonical calendar: Jalali (default for `fa`) or
16:      Gregorian (default for `en`). Meaning is explained in one line
17:      ("Determines what 'this month' and 'this week' mean").
18:   3. **Currency** — confirm Toman (`تومان`), the only currency in v1. Shown so
19:      the user knows all amounts are in Toman; no alternative currency offered.
20:   4. **Profile + first account** — display name (optional, trimmed, max 40) and
21:      first account: name (required), type `cash | bank | card`, opening balance
22:      (required integer Toman, may be 0 or negative).
23: - Completion writes the ledger with seeded categories and `onboardingComplete:
24:   true`, then enters the app.
25: - Resume at first incomplete step after an app kill.
26: 
27: ### Out of scope
28: 
29: - Login / account creation / passwords (D08).
30: - Demo or sample transactions (ledger starts with zero transactions).
31: - Multiple accounts during onboarding (second account via Settings → Accounts).
32: - Choosing Rial, another currency, or encryption.
33: - Skipping steps. Only the currency step is a confirmation with no alternative
34:   (D18); all steps must be visited.
35: 
36: ---
37: 
38: ## User stories
39: 
40: - As a first-time user, I want to choose Persian or English immediately so the
41:   rest of the setup reads in my language and direction.
42: - As a user, I want to confirm which calendar defines my months and weeks so
43:   budgets and reports match my life.
44: - As a user, I want to confirm my currency and create my main account with its
45:   real starting balance so the first total is trustworthy.
46: - As a user interrupted mid-setup, I want to resume where I left off.
47: 
48: ---
49: 
50: ## Data touched
51: 
52: Writes `LedgerData` via repository `completeOnboarding(input)` plus partial
53: settings updates per step where needed for language/theme:
54: 
55: ```ts
56: type OnboardingInput = {
57:   language: Language;              // 'fa' | 'en'
58:   calendar: Calendar;              // 'jalali' | 'gregorian'
59:   profileName: string;             // '' allowed → stored as ''  (trimmed, ≤ 40)
60:   account: {
61:     name: string;                  // trimmed, 1–60
62:     type: AccountType;             // 'cash' | 'bank' | 'card'
63:     openingBalance: number;        // integer Toman, may be ≤ 0
64:   };
65: };
66: ```
67: 
68: Created on completion:
69: 
70: - `ledger`: `schemaVersion: 1`, `profileName`, `calendar`, `currency: 'toman'`,
71:   `onboardingComplete: true`, timestamps.
72: - `settings`: `language`, `theme: 'system'`, `fontScale: 'medium'`,
73:   `currencyDisplay: 'toman'`, `appLockEnabled: false`.
74: - `accounts`: one account with `archived: false`, `sortOrder: 0`.
75: - `categories`: all seeded expense and income categories (D39b) with `sortOrder`.
76: - empty collections for transactions, rules, jobs, hour logs, budgets.
77: - `transactions: []` — no demo data.
78: 
79: Mock fields consumed: none beyond the above; fixtures cover completed ledger and
80: each intermediate step preview.
81: 
82: ---
83: 
84: ## Screens and flow
85: 
86: - `(onboarding)/language` — two large language options (فارسی / English) with a
87:   Continue button; current selection highlighted with a check (not colour-only).
88:   Selecting a language applies it live for labels/digits; if it flips direction,
89:   show the restart prompt from `specs/02-APPEARANCE.md` (onboarding may continue
90:   in current direction until relaunch; content direction is web-safe).
91: - `(onboarding)/calendar` — two options Jalali / Gregorian with a sample
92:   formatted date in the current language (e.g. `۱۴۰۵/۰۸/۲۹` / `2026-11-20`);
93:   preselected from language at first visit, user may change; persists the choice
94:   in onboarding draft state.
95: - `(onboarding)/currency` — explains Toman as canonical currency and that Rial
96:   display can be enabled later in Settings; Continue only.
97: - `(onboarding)/account` — display name (optional), account name, account type
98:   segmented control (cash/bank/card), opening balance numeric input with Toman
99:   affordance. Inline validation; submit button "Start using Hesabak" disabled or
100:   errors shown on invalid submit.
101: - Progress indicator (step 1/4…4/4); back button returns to prior step without
102:   losing entered values.
103: - Draft persistence: each step stores its partial draft (in memory at minimum;
104:   AsyncStorage draft key `hesabak:v1:onboarding-draft` preferred so an app kill
105:   resumes). Draft is deleted on completion and contains no sensitive data.
106: 
107: ---
108: 
109: ## Rules and validations
110: 
111: - All numeric input accepts Persian or Latin digits, strips separators, and must
112:   produce a safe integer; decimals/letters rejected with translated error.
113: - Account name required, trimmed 1–60; type one of the three; opening balance
114:   required (empty string is invalid), integer, can be negative or zero, within
115:   safe integer.
116: - Calendar options supported by the calendar module; no free-form input.
117: - Categories seeded exactly once; completing onboarding twice is idempotent
118:   (if ledger already complete, route directly to app).
119: - `onboardingComplete` is only set after a valid account is created; if the
120:   write fails, show error and remain on step 4 (no partial completion).
121: - Back navigation never leaves onboarding into the app.
122: - Currency step has no Rial/other option; default Toman, display toggle only
123:   later (D11, D23).
124: 
125: ---
126: 
127: ## Acceptance criteria
128: 
129: - **AC-1** *(component)* — Fresh install with no ledger key lands on step 1;
130:   root never flashes the tab app.
131: - **AC-2** *(component)* — Language step offers fa/en, applies labels and digits
132:   immediately; default follows device detection (`fa` device → `fa`, else `en`).
133: - **AC-3** *(unit/component)* — Calendar step defaults to Jalali for `fa` and
134:   Gregorian for `en`, lets the user override before continuing, and the choice
135:   is written to `ledger.calendar`.
136: - **AC-4** *(component)* — Currency step confirms Toman and continues with no
137:   alternative currency; onboarding does not expose Rial as an input currency.
138: - **AC-5** *(unit/component)* — Account step validates name, type, and opening
139:   balance with localized inline errors; invalid submit keeps input and does not
140:   create a ledger.
141: - **AC-6** *(unit)* — Completing onboarding writes a ledger with
142:   `onboardingComplete: true`, one account, all seeded categories, and zero
143:   transactions.
144: - **AC-7** *(component)* — Killing the app mid-flow resumes at the first
145:   incomplete step with prior selections prefilled; completed onboarding never
146:   routes back to onboarding.
147: - **AC-8** *(unit/component)* — 320 pt width, 200% font scale, RTL and LTR, light
148:   and dark: all labels/buttons visible without clipping; touch targets ≥ 44 pt.
149: - **AC-9** *(e2e — after flows land)* — Maestro "fresh install → onboarding →
150:   dashboard" path can be added later; first run is exercised manually until
151:   then.
152: 
153: ---
154: 
155: ## Mock fields consumed
156: 
157: Onboarding draft fields: `step`, `language`, `calendar`, `profileName`,
158: `accountName`, `accountType`, `openingBalance` (as typed strings for inputs).
159: Fixtures: `emptyLedgerState`, `seededCategories`, `completedLedgerFixture`.
160: 
161: ---
162: 
163: ## Edge cases
164: 
165: - Existing corrupt ledger vs missing ledger: corrupt → error screen; missing →
166:   onboarding.
167: - Double-tap Continue / Start: disabled while saving, one write.
168: - Negative zero, leading zeros, spaces, huge values beyond safe integer.
169: - Persian digit input (`۱۲۳`) and Arabic-Indic digits normalized.
170: - Empty display name allowed (screen shows neutral greeting); account name is not.
171: - Back to language after changing it in step 4: direction restart prompt may
172:   appear; draft retains all values.
173: - App killed after step 3: resume at step 4; app killed after step 4 submit
174:   succeeded: resume in app, not onboarding.
175: - Locale switch while onboarding: strings update; canonical calendar already
176:   chosen stays unchanged unless user changes it in calendar step.
177: - Zero opening balance is valid (new/empty account).
178: 
179: ---
180: 
181: ## Test mapping
182: 
183: - calendar/onboarding draft logic: AC-3, AC-5, AC-6 (unit).
184: - onboarding hooks/screens: AC-1, AC-2, AC-4, AC-7, AC-8 (component).
185: - repository `completeOnboarding`: AC-6 (unit contract, error path).
186: 
187: ---
188: 
189: ## Security notes
190: 
191: - Applicable: `docs/security/03-DATA-AT-REST.md` (only profile name + account
192:   data stored locally; no secrets), `05-INPUT-AND-VALIDATION.md` (numeric
193:   parsing, length caps), `06-PLATFORM-HARDENING.md` (no permissions added),
194:   `08-PRIVACY-AND-LOGGING.md` (do not log profile name/balances).
195: - No network calls, no telemetry.
196: 
197: ---
198: 
199: ## Tasks
200: 
201: - [ ] Onboarding draft state + persistence hook.
202: - [ ] 4 step screens + step indicator + validation messages.
203: - [ ] `completeOnboarding` repository mutation + seed categories.
204: - [ ] Root gate wiring (`onboardingComplete`) and resume behavior.
205: - [ ] Tests per mapping.
206: 
207: ## References
208: 
209: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`LOCALIZATION.md`](../LOCALIZATION.md),
210:   [`DECISIONS.md`](../DECISIONS.md) (D08, D10, D11, D18, D39b, D39i),
211:   `specs/02-APPEARANCE.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\04-TRANSACTIONS.md"
}
```

Read file D:\_Development\hesabak\docs\specs\04-TRANSACTIONS.md, lines 1-261
1: # Spec 04 — Transactions, Transfers, Adjustments, Date Picker
2: 
3: The money-movement core. Branch: `feature/transactions`. Depends on
4: `finance-core` (step 2) and onboarding (step 3).
5: 
6: ---
7: 
8: ## Scope
9: 
10: ### In scope
11: 
12: - **Expense** transaction: amount, account, expense category (optional),
13:   date ≤ today, note (optional).
14: - **Income** transaction: amount, account, income category (optional), date ≤
15:   today, note.
16: - **Transfer** between two different active accounts: amount, source account,
17:   destination account, date ≤ today, note. Creates two linked legs sharing a
18:   `transferId`; both excluded from income, expense, net, budgets, and category
19:   analysis.
20: - **Adjustment**: signed integer amount on one account, date ≤ today, note.
21:   Created from account detail; excluded from totals and analysis.
22: - Transaction lists:
23:   - Expenses tab: expense transactions + payable debt interest? Show expense
24:     and debt_payment interest under Expenses list (rule-generated rows show
25:     `debt_payment` with interest/principal split); include filters by account,
26:     category, period (day/week/month in canonical calendar).
27:   - Incomes tab: income transactions (manual, salary, project, hourly,
28:     receivable) with filters similarly.
29: - Detail/edit/delete:
30:   - Edit any transaction (recomputes all selectors); editing a transfer leg
31:     edits the pair; editing a recurring-generated transaction keeps its
32:     `recurringId`/`occurrenceDate`.
33:   - Delete is permanent after a confirmation dialog. Deleting a transfer leg
34:     deletes both legs. Deleting a recurring-generated transaction reverts the
35:     rule's `currentDueDate` to that occurrence. Deleting an auto-posted salary
36:     keeps `periodKey` in `job.postedPeriodKeys` (no re-post).
37: - Shared **calendar-aware date picker** modal (Jalali or Gregorian, locale
38:   labels/digits), no third-party picker.
39: - Numeric money input helper: accepts Persian/Latin/Arabic-Indic digits, strips
40:   grouping, rejects decimals; outputs integer Toman.
41: 
42: ### Out of scope
43: 
44: - Future-dated transactions (D33).
45: - Soft delete, undo history, audit log (D17).
46: - Receipts, attachments, camera, file picker, tags, split transactions.
47: - Multi-currency, Rial input.
48: - Export (spec 11) and charts (spec 09).
49: 
50: ---
51: 
52: ## User stories
53: 
54: - As a user, I want to record spending in seconds with the right account and
55:   category.
56: - As a user moving money between my own accounts, I want both account balances
57:   updated without that showing as income or spending.
58: - As a user whose balance is wrong, I want to correct one account with an
59:   adjustment that doesn't distort my spending report.
60: - As a user, I want to back-date a missed expense but never accidentally record
61:   a future one.
62: - As a Jalali-calendar user, I want a date picker with Persian months and
63:   digits.
64: 
65: ---
66: 
67: ## Data touched
68: 
69: Uses `Transaction` union, `Account`, `Category`, `RecurringRule`, `Job`
70: (`DATA_MODEL.md`). Input types:
71: 
72: ```ts
73: type ExpenseInput = {
74:   type: 'expense'; amount: number; accountId: string;
75:   categoryId: string | null; date: DateString; note: string | null;
76: };
77: type IncomeInput = {
78:   type: 'income'; amount: number; accountId: string;
79:   categoryId: string | null; date: DateString; note: string | null;
80: };
81: type TransferInput = {
82:   fromAccountId: string; toAccountId: string; amount: number;
83:   date: DateString; note: string | null;
84: };
85: type AdjustmentInput = {
86:   type: 'adjustment'; amount: number; accountId: string;
87:   date: DateString; note: string | null;
88: };
89: ```
90: 
91: Repository: `saveTransaction`, `saveTransfer`, `deleteTransaction`. Selectors
92: feed `periodTotals`, `account balance`, lists, budget usage, charts.
93: 
94: ---
95: 
96: ## Screens
97: 
98: - **Add/Edit transaction** (`/transactions/new?kind=…`, `/transactions/[id]`):
99:   - Type switch on create when opened from generic quick-add: Expense / Income
100:     / Transfer. Adjustment only from account detail.
101:   - Amount field (large, autofocus on create, Toman suffix, numeric keypad).
102:   - Account picker (active accounts only; archived hidden; empty disabled).
103:   - Category picker (active categories of matching kind; optional "No
104:     category"; archived category retained only when editing an existing value).
105:   - Date field opens the date-picker modal; default today; future dates
106:     disabled in the picker and rejected at validation.
107:   - Note field optional (max 280), multiline.
108:   - Save button disabled while pending; localized inline errors; delete button
109:     in edit mode with confirmation.
110: - **Date picker modal** (shared component): header with selected date preview
111:   in locale + calendar; three `@expo/ui` pickers (year / month / day) populated
112:   from calendar helpers; month/day ranges update with year; "Today" and
113:   "Cancel"/"Done" actions; max selectable day = today.
114: - **Transaction lists** (Expenses tab / Incomes tab sections): grouped by
115:   localized day headers, rows showing category/title, account name, formatted
116:   amount with sign and semantic colour plus sign cue, note preview; tap opens
117:   detail/edit; period switcher (day/week/month with prev/next) using canonical
118:   calendar; empty/loading/error states; filter by account and category.
119: - **Account history** (in spec 03) reuses the same row + edit route.
120: - **Delete confirmation**: names the transaction and explains side effects
121:   ("This will return the recurring item to due" / "Both transfer entries will
122:   be deleted" / "The salary for this period will not be re-posted").
123: 
124: ---
125: 
126: ## Rules and edge cases
127: 
128: - **Amount:** integer > 0 for expense/income/transfer; adjustment non-zero
129:   signed. Max `Number.MAX_SAFE_INTEGER` (practically cap input length, show
130:   translated error when exceeded).
131: - **Date:** valid `YYYY-MM-DD` in the ledger's canonical calendar selection;
132:   cannot be after today in ledger calendar. Date picker clamps.
133: - **Account:** must be active and exist. Transfer source ≠ destination; both
134:   active; creates both legs atomically or neither.
135: - **Category:** optional; if set must be active and correct kind on create; on
136:   edit, keeping an existing archived category is allowed, choosing another
137:   archived one is not. Clearing a category is allowed.
138: - **Transfer legs:** same amount/date/note? Editing a leg's note updates both
139:   legs' notes; each row displays account-specific direction (`out`/`in`).
140:   Editing amount/date/accounts updates both. Deleting the transaction from
141:   either account deletes both rows.
142: - **Adjustments:** positive increases balance; negative decreases; excluded from
143:   income/expense/budget/analysis; visible in account history marked as
144:   adjustment.
145: - **Recurring-generated transactions:** show a source link to the rule; edit
146:   allowed (amount/category/account) without unlinking; delete reverts rule to
147:   the occurrence due (spec 06).
148: - **Salary/project/hourly links:** deleting auto salary removes income and keeps
149:   posted memory; editing auto salary keeps `jobId`+`periodKey`; project postings
150:   cannot exceed job total (validated at posting time in spec 05, editing uses
151:   same rule).
152: - **Notes:** trimmed; empty → `null`; max 280 chars.
153: - **Double save / rapid taps:** pending guard; one mutation per submit; on error
154:   keep form values and show translated error.
155: - **Edit of deleted/invalid id:** show not-found state with back action.
156: - **Deleting a transaction referenced by an open screen:** navigation returns to
157:   the list; lists refresh via repository state.
158: 
159: ---
160: 
161: ## Acceptance criteria
162: 
163: - **AC-1** *(unit/component)* — Expense and income forms validate amount
164:   (integer > 0), account (active), category (optional, matching kind), date
165:   (≤ today), note (≤ 280); invalid submit shows translated inline errors and
166:   retains input.
167: - **AC-2** *(unit)* — Creating an expense or income writes the transaction and
168:   selectors recompute period totals and account balance immediately.
169: - **AC-3** *(unit/component)* — Transfer requires two different active accounts
170:   and creates exactly two legs with shared `transferId`, opposite directions,
171:   equal amount/date; editing or deleting either leg changes/deletes both.
172: - **AC-4** *(unit)* — Transfer legs and adjustments never change income,
173:   expense, net, budget spent, or category breakdown; they do change the
174:   affected account balances.
175: - **AC-5** *(unit/component)* — Adjustment requires non-zero signed integer and
176:   is creatable only from account context; it appears in account history.
177: - **AC-6** *(unit/component)* — Future dates cannot be selected in the picker
178:   and are rejected by validation for create and edit.
179: - **AC-7** *(unit/component)* — Date picker renders Jalali months/days when the
180:   ledger calendar is `jalali` and Gregorian when `gregorian`, with locale digits
181:   and labels; changing year updates leap-month day count and clamps day.
182: - **AC-8** *(component)* — Lists render grouped by day, newest first, with
183:   localized dates, formatted amounts (Toman or Rial display), sign cues not
184:   colour-only, and loading/empty/error states.
185: - **AC-9** *(unit/component)* — Delete asks for confirmation; confirming deletes
186:   the transaction permanently; deleting a recurring-generated transaction
187:   reverts the rule due date; deleting an auto salary does not cause re-post on
188:   next load; deleting a transfer deletes both legs.
189: - **AC-10** *(unit/component)* — Money input normalizes Persian and Latin
190:   digits, rejects decimals/non-numeric safely, and outputs an integer Toman.
191: - **AC-11** *(component/manual)* — All strings translated, RTL and LTR layouts,
192:   200% font scale, 320 pt width, light/dark pass; touch targets ≥ 44 pt.
193: - **AC-12** *(e2e — authored after this branch)* — `.maestro/add-expense.yaml`
194:   records an expense and sees the dashboard total update on a development
195:   build.
196: 
197: ---
198: 
199: ## Mock fields consumed
200: 
201: Transaction row: `id`, `type`, `date`, `amount`, `principal`, `interest`,
202: `accountId`, `categoryId`, `note`, `transferId`, `direction`, `recurringId`,
203: `occurrenceDate`, `jobId`, `periodKey`, `hourLogId`. Fixtures: populated mixed
204: ledger, empty, long Persian/Arabic notes (276–280 chars), negative account,
205: large amounts, transfer pair, adjustment, recurring-generated and salary-linked
206: records, RTL strings.
207: 
208: ---
209: 
210: ## Edge cases
211: 
212: - Editing a transaction to move it to another account changes both account
213:   balances.
214: - Transfer to the same account blocked both in UI and validator.
215: - Archived account/category on an existing transaction (edit shows marker,
216:   cannot select archived alternatives).
217: - Zero/blank/negative/over-long amount input; Persian digits; pasted separators.
218: - 29Esfand / leap-year Jalali date; Gregorian Feb 29; day 31 in 30-day Jalali
219:   month clamped in picker.
220: - Note with ZWNJ and emoji; note exactly 280 vs 281.
221: - Delete while another list screen is mounted; back stack stays valid.
222: - Saving income with auto-posted salary in same period manually is allowed
223:   (manual income has no `jobId`/`periodKey`; no idempotency conflict).
224: - Editing a debt_payment or salary from the generic edit route opens the
225:   matching source screen? — Keep generic edit for fields allowed; debt repayment
226:   editing uses the same transaction edit restricted to amount/date/note/account
227:   and preserves principal/interest split; delete follows rule-revert behavior.
228: 
229: ---
230: 
231: ## Security notes
232: 
233: - `03-DATA-AT-REST.md`, `05-INPUT-AND-VALIDATION.md` (normalize numbers and
234:   strings; cap lengths), `08-PRIVACY-AND-LOGGING.md` (no balance logging).
235: 
236: ## Test mapping
237: 
238: - validators/money parser: AC-1, AC-5, AC-6, AC-10 (unit).
239: - selectors with mixed fixtures: AC-2, AC-4 (unit).
240: - repository transfer/salary/delete behavior: AC-3, AC-9 (unit).
241: - date picker component: AC-7 (unit/component).
242: - forms/list screens: AC-1, AC-8, AC-11 (component).
243: - Maestro: AC-12 (authored here, run on dev build).
244: 
245: ---
246: 
247: ## Tasks
248: 
249: - [ ] Transaction input schemas + money parser/normalizer helpers.
250: - [ ] Repository save/delete for expense, income, adjustment, transfer pair.
251: - [ ] Shared date picker modal + calendar helpers usage.
252: - [ ] Forms/hooks + screens/routes for create/edit; delete confirm dialog.
253: - [ ] Lists with grouping/filtering/period switcher.
254: - [ ] Translation keys; fixtures; tests per mapping.
255: - [ ] Author Maestro `add-expense` flow.
256: 
257: ## References
258: 
259: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`LOCALIZATION.md`](../LOCALIZATION.md),
260:   [`DECISIONS.md`](../DECISIONS.md) (D05, D13, D17, D23, D27, D33, D38),
261:   `specs/03`, `specs/06`, `specs/08`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\global.css"
}
```

Read file D:\_Development\hesabak\src\global.css, lines 1-83
1: @import "tailwindcss/theme.css" layer(theme);
2: @import "tailwindcss/preflight.css" layer(base);
3: @import "tailwindcss/utilities.css";
4: @import "nativewind/theme";
5: 
6: @theme {
7:   --text-2xs: 0.625rem;
8:   --text-2xs--line-height: 1.4;
9: }
10: 
11: /* ─── Theme: design tokens (light / dark) ─────────────────────────
12:    1. :root              — light defaults (all platforms)
13:    2. @media dark :root  — dark defaults; nativewind maps this to
14:                            Appearance.getColorScheme() on native. */
15: @layer theme {
16:   :root {
17:     --primary: 23 23 23;
18:     --primary-foreground: 250 250 250;
19:     --card: 255 255 255;
20:     --secondary: 245 245 245;
21:     --secondary-foreground: 23 23 23;
22:     --background: 255 255 255;
23:     --popover: 255 255 255;
24:     --popover-foreground: 10 10 10;
25:     --muted: 245 245 245;
26:     --muted-foreground: 115 115 115;
27:     --destructive: 231 0 11;
28:     --foreground: 10 10 10;
29:     --border: 229 229 229;
30:     --input: 229 229 229;
31:     --ring: 212 212 212;
32:     --accent: 247 247 247;
33:     --accent-foreground: 52 52 52;
34:     --success: 22 163 74;
35:     --warning: 217 119 6;
36:   }
37: 
38:   @media (prefers-color-scheme: dark) {
39:     :root {
40:       --primary: 255 245 245;
41:       --primary-foreground: 23 23 23;
42:       --card: 23 23 23;
43:       --secondary: 38 38 38;
44:       --secondary-foreground: 250 250 250;
45:       --background: 10 10 10;
46:       --popover: 23 23 23;
47:       --popover-foreground: 250 250 250;
48:       --muted: 38 38 38;
49:       --muted-foreground: 161 161 161;
50:       --destructive: 255 100 103;
51:       --foreground: 250 250 250;
52:       --border: 46 46 46;
53:       --input: 46 46 46;
54:       --accent: 38 38 38;
55:       --accent-foreground: 250 250 250;
56:       --ring: 115 115 115;
57:       --success: 74 222 128;
58:       --warning: 251 191 36;
59:     }
60:   }
61: }
62: 
63: @theme inline {
64:   --color-primary: rgb(var(--primary));
65:   --color-primary-foreground: rgb(var(--primary-foreground));
66:   --color-card: rgb(var(--card));
67:   --color-secondary: rgb(var(--secondary));
68:   --color-secondary-foreground: rgb(var(--secondary-foreground));
69:   --color-background: rgb(var(--background));
70:   --color-popover: rgb(var(--popover));
71:   --color-popover-foreground: rgb(var(--popover-foreground));
72:   --color-muted: rgb(var(--muted));
73:   --color-muted-foreground: rgb(var(--muted-foreground));
74:   --color-destructive: rgb(var(--destructive));
75:   --color-foreground: rgb(var(--foreground));
76:   --color-border: rgb(var(--border));
77:   --color-input: rgb(var(--input));
78:   --color-ring: rgb(var(--ring));
79:   --color-accent: rgb(var(--accent));
80:   --color-accent-foreground: rgb(var(--accent-foreground));
81:   --color-success: rgb(var(--success));
82:   --color-warning: rgb(var(--warning));
83: }

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\components\\app-tabs.tsx"
}
```

Read file D:\_Development\hesabak\src\components\app-tabs.tsx, lines 1-34
1: import { NativeTabs } from 'expo-router/native-tabs';
2: import { useColorScheme } from 'react-native';
3: 
4: import { Colors } from '@/constants/theme';
5: import { useT } from '@/lib/i18n';
6: 
7: export default function AppTabs() {
8:   const t = useT();
9:   const scheme = useColorScheme();
10:   const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
11: 
12:   return (
13:     <NativeTabs
14:       backgroundColor={colors.background}
15:       indicatorColor={colors.backgroundElement}
16:       labelStyle={{ selected: { color: colors.text } }}>
17:       <NativeTabs.Trigger name="index">
18:         <NativeTabs.Trigger.Label>{t('tabs.home')}</NativeTabs.Trigger.Label>
19:         <NativeTabs.Trigger.Icon
20:           src={require('@/assets/images/tabIcons/home.png')}
21:           renderingMode="template"
22:         />
23:       </NativeTabs.Trigger>
24: 
25:       <NativeTabs.Trigger name="explore">
26:         <NativeTabs.Trigger.Label>{t('tabs.explore')}</NativeTabs.Trigger.Label>
27:         <NativeTabs.Trigger.Icon
28:           src={require('@/assets/images/tabIcons/explore.png')}
29:           renderingMode="template"
30:         />
31:       </NativeTabs.Trigger>
32:     </NativeTabs>
33:   );
34: }

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\features\\auth\\screens\\login-screen.tsx"
}
```

Read file D:\_Development\hesabak\src\features\auth\screens\login-screen.tsx, lines 1-106
1: import { router } from 'expo-router';
2: import { Pressable, View } from 'react-native';
3: 
4: import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
5: import { Text } from '@/components/ui/text';
6: import { AuthErrorBanner } from '@/features/auth/components/auth-error-banner';
7: import { AuthShell } from '@/features/auth/components/auth-shell';
8: import { FormField } from '@/features/auth/components/form-field';
9: import { useLoginForm } from '@/features/auth/hooks/use-login-form';
10: import { IDENTIFIER_MAX_LENGTH, PASSWORD_MAX_LENGTH } from '@/lib/auth/validation';
11: import { useT } from '@/lib/i18n';
12: 
13: export function LoginScreen() {
14:   const t = useT();
15:   const {
16:     identifier,
17:     errors,
18:     formError,
19:     isSubmitting,
20:     identifierInputRef,
21:     passwordInputRef,
22:     handleIdentifierChange,
23:     handlePasswordChange,
24:     handleSubmit,
25:   } = useLoginForm();
26: 
27:   return (
28:     <AuthShell
29:       title={t('auth.signIn.title')}
30:       subtitle={t('auth.signIn.subtitle')}
31:       footer={
32:         <View className="flex-row items-center justify-center gap-1">
33:           <Text size="sm" className="text-muted-foreground">
34:             {t('auth.signIn.noAccount')}
35:           </Text>
36:           <Pressable
37:             onPress={() => router.push('/signup')}
38:             accessibilityRole="link"
39:             hitSlop={8}
40:             testID="login-signup-link"
41:             className="min-h-11 justify-center px-1">
42:             <Text size="sm" bold className="text-primary">
43:               {t('auth.signIn.signUpLink')}
44:             </Text>
45:           </Pressable>
46:         </View>
47:       }>
48:       <View className="gap-4">
49:         <AuthErrorBanner message={formError ? t(formError) : undefined} />
50: 
51:         <FormField
52:           ref={identifierInputRef}
53:           label={t('auth.signIn.identifierLabel')}
54:           placeholder={t('auth.signIn.identifierPlaceholder')}
55:           testID="login-identifier-input"
56:           value={identifier}
57:           onChangeText={handleIdentifierChange}
58:           error={errors.identifier ? t(errors.identifier) : undefined}
59:           maxLength={IDENTIFIER_MAX_LENGTH}
60:           autoCapitalize="none"
61:           autoCorrect={false}
62:           autoComplete="username"
63:           textContentType="username"
64:           keyboardType="email-address"
65:           returnKeyType="next"
66:           onSubmitEditing={() => passwordInputRef.current?.focus()}
67:         />
68: 
69:         <FormField
70:           ref={passwordInputRef}
71:           label={t('auth.signIn.passwordLabel')}
72:           placeholder={t('auth.signIn.passwordPlaceholder')}
73:           testID="login-password-input"
74:           onChangeText={handlePasswordChange}
75:           error={errors.password ? t(errors.password) : undefined}
76:           secure
77:           maxLength={PASSWORD_MAX_LENGTH}
78:           autoCapitalize="none"
79:           autoCorrect={false}
80:           autoComplete="current-password"
81:           textContentType="password"
82:           returnKeyType="go"
83:           onSubmitEditing={() => {
84:             void handleSubmit();
85:           }}
86:         />
87: 
88:         <Button
89:           onPress={() => {
90:             void handleSubmit();
91:           }}
92:           isDisabled={isSubmitting}
93:           accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
94:           testID="login-submit-button"
95:           className="w-full min-h-11">
96:           {isSubmitting ? <ButtonSpinner /> : null}
97:           <ButtonText>
98:             {isSubmitting ? t('auth.signIn.submitting') : t('auth.signIn.submit')}
99:           </ButtonText>
100:         </Button>
101:       </View>
102:     </AuthShell>
103:   );
104: }
105: 
106: export default LoginScreen;

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\features\\auth\\screens\\signup-screen.tsx"
}
```

Read file D:\_Development\hesabak\src\features\auth\screens\signup-screen.tsx, lines 1-134
1: import { router } from 'expo-router';
2: import { Pressable, View } from 'react-native';
3: 
4: import { Button, ButtonSpinner, ButtonText } from '@/components/ui/button';
5: import { Text } from '@/components/ui/text';
6: import { AuthErrorBanner } from '@/features/auth/components/auth-error-banner';
7: import { AuthShell } from '@/features/auth/components/auth-shell';
8: import { FormField } from '@/features/auth/components/form-field';
9: import { PasswordStrengthMeter } from '@/features/auth/components/password-strength-meter';
10: import { useSignUpForm } from '@/features/auth/hooks/use-signup-form';
11: import {
12:   EMAIL_MAX_LENGTH,
13:   PASSWORD_MAX_LENGTH,
14:   USERNAME_MAX_LENGTH,
15: } from '@/lib/auth/validation';
16: import { useT } from '@/lib/i18n';
17: 
18: export function SignUpScreen() {
19:   const t = useT();
20:   const {
21:     username,
22:     email,
23:     errors,
24:     formError,
25:     strength,
26:     isSubmitting,
27:     usernameInputRef,
28:     emailInputRef,
29:     passwordInputRef,
30:     handleUsernameChange,
31:     handleEmailChange,
32:     handlePasswordChange,
33:     handleSubmit,
34:   } = useSignUpForm();
35: 
36:   return (
37:     <AuthShell
38:       title={t('auth.signUp.title')}
39:       subtitle={t('auth.signUp.subtitle')}
40:       footer={
41:         <View className="flex-row items-center justify-center gap-1">
42:           <Text size="sm" className="text-muted-foreground">
43:             {t('auth.signUp.hasAccount')}
44:           </Text>
45:           <Pressable
46:             onPress={() => router.replace('/login')}
47:             accessibilityRole="link"
48:             hitSlop={8}
49:             testID="signup-signin-link"
50:             className="min-h-11 justify-center px-1">
51:             <Text size="sm" bold className="text-primary">
52:               {t('auth.signUp.signInLink')}
53:             </Text>
54:           </Pressable>
55:         </View>
56:       }>
57:       <View className="gap-4">
58:         <AuthErrorBanner message={formError ? t(formError) : undefined} />
59: 
60:         <FormField
61:           ref={usernameInputRef}
62:           label={t('auth.signUp.usernameLabel')}
63:           placeholder={t('auth.signUp.usernamePlaceholder')}
64:           testID="signup-username-input"
65:           value={username}
66:           onChangeText={handleUsernameChange}
67:           error={errors.username ? t(errors.username) : undefined}
68:           maxLength={USERNAME_MAX_LENGTH}
69:           autoComplete="username-new"
70:           textContentType="username"
71:           autoCapitalize="none"
72:           autoCorrect={false}
73:           returnKeyType="next"
74:           onSubmitEditing={() => emailInputRef.current?.focus()}
75:         />
76: 
77:         <FormField
78:           ref={emailInputRef}
79:           label={t('auth.signUp.emailLabel')}
80:           placeholder={t('auth.signUp.emailPlaceholder')}
81:           testID="signup-email-input"
82:           value={email}
83:           onChangeText={handleEmailChange}
84:           error={errors.email ? t(errors.email) : undefined}
85:           maxLength={EMAIL_MAX_LENGTH}
86:           autoComplete="email"
87:           textContentType="emailAddress"
88:           keyboardType="email-address"
89:           autoCapitalize="none"
90:           autoCorrect={false}
91:           returnKeyType="next"
92:           onSubmitEditing={() => passwordInputRef.current?.focus()}
93:         />
94: 
95:         <FormField
96:           ref={passwordInputRef}
97:           label={t('auth.signUp.passwordLabel')}
98:           placeholder={t('auth.signUp.passwordPlaceholder')}
99:           testID="signup-password-input"
100:           onChangeText={handlePasswordChange}
101:           error={errors.password ? t(errors.password) : undefined}
102:           secure
103:           maxLength={PASSWORD_MAX_LENGTH}
104:           autoComplete="new-password"
105:           textContentType="newPassword"
106:           autoCapitalize="none"
107:           autoCorrect={false}
108:           returnKeyType="go"
109:           onSubmitEditing={() => {
110:             void handleSubmit();
111:           }}
112:         />
113: 
114:         <PasswordStrengthMeter strength={strength} />
115: 
116:         <Button
117:           onPress={() => {
118:             void handleSubmit();
119:           }}
120:           isDisabled={isSubmitting}
121:           accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
122:           testID="signup-submit-button"
123:           className="w-full min-h-11">
124:           {isSubmitting ? <ButtonSpinner /> : null}
125:           <ButtonText>
126:             {isSubmitting ? t('auth.signUp.submitting') : t('auth.signUp.submit')}
127:           </ButtonText>
128:         </Button>
129:       </View>
130:     </AuthShell>
131:   );
132: }
133: 
134: export default SignUpScreen;

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\components\\app-tabs.web.tsx"
}
```

Read file D:\_Development\hesabak\src\components\app-tabs.web.tsx, lines 1-122
1: import {
2:   Tabs,
3:   TabList,
4:   TabTrigger,
5:   TabSlot,
6:   TabTriggerSlotProps,
7:   TabListProps,
8: } from 'expo-router/ui';
9: import { SymbolView } from 'expo-symbols';
10: import type { ComponentProps } from 'react';
11: import { Pressable, useColorScheme, View, StyleSheet } from 'react-native';
12: 
13: import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
14: import { useT } from '@/lib/i18n';
15: 
16: import { ExternalLink } from './external-link';
17: import { ThemedText } from './themed-text';
18: import { ThemedView } from './themed-view';
19: 
20: export default function AppTabs() {
21:   const t = useT();
22: 
23:   return (
24:     <Tabs>
25:       <TabSlot style={{ height: '100%' }} />
26:       <TabList asChild>
27:         <CustomTabList>
28:           <TabTrigger name="home" href="/" asChild>
29:             <TabButton>{t('tabs.home')}</TabButton>
30:           </TabTrigger>
31:           <TabTrigger name="explore" href="/explore" asChild>
32:             <TabButton>{t('tabs.explore')}</TabButton>
33:           </TabTrigger>
34:         </CustomTabList>
35:       </TabList>
36:     </Tabs>
37:   );
38: }
39: 
40: type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & Pick<ComponentProps<typeof Pressable>, 'ref'>;
41: 
42: export function TabButton({ children, isFocused, ...props }: TabButtonProps) {
43:   return (
44:     <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
45:       <ThemedView
46:         type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
47:         style={styles.tabButtonView}>
48:         <ThemedText type="small" themeColor={isFocused ? 'text' : 'textSecondary'}>
49:           {children}
50:         </ThemedText>
51:       </ThemedView>
52:     </Pressable>
53:   );
54: }
55: 
56: export function CustomTabList(props: TabListProps) {
57:   const t = useT();
58:   const scheme = useColorScheme();
59:   const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
60: 
61:   return (
62:     <View {...props} style={styles.tabListContainer}>
63:       <ThemedView type="backgroundElement" style={styles.innerContainer}>
64:         <ThemedText type="smallBold" style={styles.brandText}>
65:           {t('common.appName')}
66:         </ThemedText>
67: 
68:         {props.children}
69: 
70:         <ExternalLink href="https://docs.expo.dev" asChild>
71:           <Pressable style={styles.externalPressable}>
72:             <ThemedText type="link">Docs</ThemedText>
73:             <SymbolView
74:               tintColor={colors.text}
75:               name={{ ios: 'arrow.up.right.square', web: 'link' }}
76:               size={12}
77:             />
78:           </Pressable>
79:         </ExternalLink>
80:       </ThemedView>
81:     </View>
82:   );
83: }
84: 
85: const styles = StyleSheet.create({
86:   tabListContainer: {
87:     position: 'absolute',
88:     width: '100%',
89:     padding: Spacing.three,
90:     justifyContent: 'center',
91:     alignItems: 'center',
92:     flexDirection: 'row',
93:   },
94:   innerContainer: {
95:     paddingVertical: Spacing.two,
96:     paddingHorizontal: Spacing.five,
97:     borderRadius: Spacing.five,
98:     flexDirection: 'row',
99:     alignItems: 'center',
100:     flexGrow: 1,
101:     gap: Spacing.two,
102:     maxWidth: MaxContentWidth,
103:   },
104:   brandText: {
105:     marginRight: 'auto',
106:   },
107:   pressed: {
108:     opacity: 0.7,
109:   },
110:   tabButtonView: {
111:     paddingVertical: Spacing.one,
112:     paddingHorizontal: Spacing.three,
113:     borderRadius: Spacing.three,
114:   },
115:   externalPressable: {
116:     flexDirection: 'row',
117:     justifyContent: 'center',
118:     alignItems: 'center',
119:     gap: Spacing.one,
120:     marginLeft: Spacing.three,
121:   },
122: });

---

## Assistant

_Thinking:_

Now, this is a planning task about UI/UX design. Let me read remaining specs relevant to design: 10-SETTINGS, 09-ANALYSIS, 07-BUDGETS, 06-RECURRING, 05-JOBS, 12-ACCESSIBILITY, 03-ACCOUNTS, LOCALIZATION, clean-code accessibility and styling. Also check .maestro, scripts, and whether there is existing design doc. Search for "design" mentions in docs. And package has both gluestack, nativewind, react-aria; AGENTS instructions from skill say @expo/ui preferred for sheets, pickers etc. There may be tension: docs say @expo/ui date pickers. Good.

Let me launch subagents for research in parallel now, while I continue reading. They can websearch. UX Researcher: benchmarks + RTL/Persian + finance app IA & flows. UI Designer: visual design system + trends. I need to give them project context and ask for concrete, actionable outputs, no file writes. They should use web search for current (2025-2026) patterns.

Let me spawn both and read files simultaneously.

**Tool: subagent**

**Input:**
```json
{
  "agent": "UX Researcher",
  "description": "Finance app UX benchmark research",
  "prompt": "You are research support for a PLAN ONLY (do not edit or write any files; read-only research + reporting). Project: \"Hesabak\", a local-first personal finance tracker mobile app (Expo SDK 58 / React Native, iOS + Android, no backend, no account, offline) for Persian- and English-speaking users (Iranian users; Toman canonical, Rial display toggle; Jalali/Gregorian canonical calendar). Current UI is mostly starter/auth screens; a full product spec exists in D:\\_Development\\hesabak\\docs\\specs\\ (00-SCREEN-MAP, 01-ONBOARDING, 02-APPEARANCE, 04-TRANSACTIONS, 08-DASHBOARD, 10-SETTINGS, 12-ACCESSIBILITY). Planned IA: 5 bottom tabs = Home (dashboard), Expenses, Incomes, Analysis, Settings. Core jobs: record expense/income/transfer fast; see total balance + per-account balances; budgets progress; due bills/subscriptions/debts with mark-paid; jobs/salary auto-post + upcoming salary hint; analysis charts; app lock; export.\n\nTask: Using web search (2025-2026 current sources), research UX best practices and patterns from top modern mobile finance apps and platform design guidelines:\n- Apple Human Interface Guidelines (current), Material 3 / Material 3 Expressive (2025) for Android\n- Top finance apps: Revolut, Monzo, Wise, Nubank, Copilot Money, YNAB, Rocket Money, maybe Iranian banking/finance apps (e.g., Bank Mellat, Bank Melli, Snapp! Pay, Dr. Hesab?) especially RTL/Persian handling.\n- Mobile UX fundamentals: onboarding (≤1 min to first value), dashboard hierarchy, quick-add/FAB vs bottom sheet vs tab, transaction entry speed (numeric keypad, amount-first, category chips, smart defaults, recent categories), lists + grouping + filters, budgets progress, due items, empty/loading/error states, destructive confirmations, undo, settings organization, charts/analysis clarity, haptics/motion restraint, accessibility (Dynamic Type 200%, contrast, touch targets, screen readers, reduce motion), dark mode, RTL/Persian typography & digit handling.\n- Patterns specific to this app: \"mark paid\" settlement sheet, transfer two-leg model, no login, local-first privacy cues, app lock entry, display-only Rial toggle.\n\nDeliver a concise but concrete report (<= 900 words) with:\n1. Top 10 rules we should enforce, each with source/app example and how it applies to Hesabak.\n2. Recommended information architecture and key screen flows (onboarding, add transaction in ≤ 2 taps + keypad, dashboard scan order, quick-add placement recommendation with rationale for 5-tab layout, due item mark-paid sheet, budgets, analysis, settings) — flag any current spec choices that conflict with best practice (e.g. dashboard section order from spec 08 has 9 stacked sections — advise grouping/prioritization within the allowed order).\n3. RTL/Persian-specific UX rules and pitfalls.\n4. Motion/haptic/feedback guidance and where to avoid it.\n5. Anti-patterns to ban.\n6. Usability test plan (5 tasks, success criteria) for a prototype.\nCite URLs for claims. Be decisive and prioritize what matters for a AAA-quality 2026 finance app."
}
```

The subagent is working in the background (sessionID: ses_d6d37429affeGBNYNTTtgXNjoc). You will receive a <background-result kind="subagent"> message when it goes idle, and again after each later round of work.
DO NOT sleep, poll, proactively check on its progress, or duplicate this subagent's work.
Work on non-overlapping tasks, or briefly tell the user what you launched and end your response.
To send it follow-ups or change its instructions while it runs, call subagent again with this sessionID.

**Tool: subagent**

**Input:**
```json
{
  "agent": "UI Designer",
  "description": "Finance app visual design system",
  "prompt": "You are design support for a PLAN ONLY (do not edit or write any files; read-only research + reporting). Project: \"Hesabak\" local-first personal finance tracker, Expo SDK 58 / React Native 0.88, iOS + Android (web builds but untested). Stack: NativeWind 5 (RC) + Tailwind tokens in src/global.css (shadcn-style semantic tokens, currently neutral/monochrome with a stray pink-tinted dark primary), gluestack-ui v5 components, @expo/ui (universal SwiftUI/Compose) available, expo-symbols, expo-glass-effect, Reanimated 4.7, expo-image. Bilingual fa (RTL, Vazirmatn font planned) / en, Toman/Rial, light/dark/system, font size small/medium/large composed with OS scaling. Planned tabs: Home, Expenses, Incomes, Analysis, Settings. Stages: onboarding, transactions, budgets, recurring, analysis charts, settings.\n\nTask: Using web search for 2025-2026 current visual design references, research a world-class visual design system for this app:\n- Current trends in top fintech apps (Revolut, Monzo, Wise, Nubank, Copilot Money, Cash App, Apple Wallet, Google Wallet, Iranian apps like Snapp! Pay / Balad / Bank apps) and design systems (Apple HIG, Material 3 Expressive 2025, Stripe, Linear, Wise Design, Polaris, Atlassian).\n- Color strategy for finance: trust vs warmth; avoiding generic fintech purple/blue gradients; accessible semantic colors (income/expense/transfer/budget ok/warning/over) in light and dark meeting WCAG AA (4.5:1 text, 3:1 UI) — give concrete hex values with contrast checks against surfaces. Consider a distinctive but trustworthy brand color for Hesabak (Persian \"hesab\" = account) with a warm accent; avoid cliché.\n- Typography for mixed Persian/Latin: Vazirmatn (weight range, line-height adjustments for Persian diacritics/descenders, numeral styling, tabular numbers, type scale for mobile with dynamic type). How to harmonize Latin numerals and Persian digits.\n- Spacing/radius/elevation conventions (iOS vs Android native feel; continuous corners; no legacy RN shadows; how to stay platform-native while sharing a brand), card/surface hierarchy, dark-mode elevation.\n- Data density rules for money: de-emphasized Toman unit, large balance display, digit grouping, negative/positive cues beyond color, tabular numerals.\n- Motion: Reanimated durations/springs, reduce-motion, what should animate (tab changes, sheet, number changes, budget bars, chart reveal) and what shouldn't.\n- Charts (6-period income vs expense trend + category breakdown; react-native-chart-kit v2) styling guidance.\n- App icon/splash/empty-state illustration direction (keep light, no heavy illustration budget).\n- Concrete token proposal table: light + dark hex for background, surface, surface-raised, border, text, text-muted, primary, income, expense, transfer, warning, over-budget, chart palette (accessible), plus radius/spacing/type scale. Verify contrast ratios (compute them). You may read D:\\_Development\\hesabak\\src\\global.css and docs/specs/02-APPEARANCE.md, 08-DASHBOARD.md for context.\n\nDeliver concise report (<= 900 words) with decisive recommendations, the token table with contrast ratios, component visual specs (cards, transaction rows, balance hero, period switcher, budget bars, tab bar, FAB/quick add, sheets), and 3-5 things to explicitly avoid. Cite URLs."
}
```

The subagent is working in the background (sessionID: ses_d6d374299ffeHMtnHJbmGQXvvy). You will receive a <background-result kind="subagent"> message when it goes idle, and again after each later round of work.
DO NOT sleep, poll, proactively check on its progress, or duplicate this subagent's work.
Work on non-overlapping tasks, or briefly tell the user what you launched and end your response.
To send it follow-ups or change its instructions while it runs, call subagent again with this sessionID.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\10-SETTINGS.md"
}
```

Read file D:\_Development\hesabak\docs\specs\10-SETTINGS.md, lines 1-230
1: # Spec 10 — Settings
2: 
3: Settings tab and cross-cutting app configuration. Branch:
4: `feature/settings-export` (step 10), with appearance controls landing earlier in
5: `feature/appearance` (spec 02). App lock enforcement lives in a root-level lock
6: gate component.
7: 
8: ---
9: 
10: ## Scope
11: 
12: ### In scope
13: 
14: - **Profile section:** display name (1–40 trimmed, edit inline or via sheet;
15:   saved via `updateProfileName`). No auth/login/account credentials in v1
16:   (D08) — auth screens kept unmounted.
17: - **Appearance section** (details in `specs/02-APPEARANCE.md`): theme
18:   (System/Light/Dark), font size (Small/Medium/Large), language (فارسی /
19:   English), currency display (Toman / Rial).
20: - **Security section:**
21:   - **App lock** toggle (`appLockEnabled`, default off).
22:   - Enabling requires `expo-local-authentication` availability and enrolled
23:     biometrics or device passcode; if unavailable show a translated
24:     explanation and keep the toggle off.
25:   - When enabled: gate on **cold start** and when returning from background
26:     after **≥ 60 seconds** (D37). Biometric prompt with device-passcode fallback
27:     (`disableDeviceFallback: false`); failure/cancel stays locked with retry;
28:     never reveals content behind the lock.
29:   - Lock screen: app name, short explanation, Unlock button (and Cancel keeps
30:     locked); localized; accessible.
31:   - Disabling requires a successful authentication first (if the app is
32:     currently unlocked, still confirm).
33:   - Background grace timer resets on foreground; `AppState` transitions
34:     handled; no data logged.
35: - **Data section:**
36:   - **Accounts** → `/accounts` (spec 03).
37:   - **Categories** → `/categories` (spec 03).
38:   - **Budgets** → `/budgets` (spec 07).
39:   - **Recurring rules** → `/recurring` (spec 06).
40:   - **Export backup** → export actions (spec 11: JSON backup, CSV transactions).
41: - **About section:** app name, version (from Expo config/constants), a short
42:   privacy line ("Your data stays on this device. No account, no network.") —
43:   no external links required.
44: - Settings persists through the repository `updateSettings` /
45:   `updateProfileName`; optimistic UI with rollback and translated error.
46: - Loading/error state if ledger fails to load.
47: 
48: ### Out of scope
49: 
50: - Login, sign-up, account deletion on a server, password change (deferred with
51:   backend).
52: - Cloud sync/backup toggle, import/restore.
53: - Notification settings, reminder configuration.
54: - Multi-profile switching.
55: - Screenshot blocking / screen-capture protection (not installed; residual risk
56:   in `03-DATA-AT-REST.md`; not required for v1).
57: - Account deletion UI (local data reset "erase all data" is **not** in v1 —
58:   uninstalling or clearing app data is the only reset path; documented risk).
59: 
60: ---
61: 
62: ## User stories
63: 
64: - As a user, I want to change my display name and how the app looks without
65:   hunting through menus.
66: - As a user, I want the app locked with my fingerprint/face or passcode when
67:   someone picks up my phone.
68: - As a user, I want one place to reach accounts, categories, budgets, recurring
69:   rules, and backup export.
70: - As a user, I want the app to stay unlocked after a quick switch to another
71:   app, but lock after a minute away.
72: 
73: ---
74: 
75: ## Data touched
76: 
77: - `Settings.appLockEnabled` (plus existing appearance fields).
78: - `Ledger.profileName`.
79: - Reads: no new persisted fields beyond `DATA_MODEL.md`.
80: - Local-only app state: `isLocked` (in-memory, not persisted), background
81:   timestamp reference (in-memory).
82: 
83: ---
84: 
85: ## Screens / components
86: 
87: - **Settings screen** (`/settings` route → tab root): grouped sections with
88:   navigable rows for Accounts, Categories, Budgets, Recurring, Export; inline
89:   controls for appearance; toggle for app lock; profile name row.
90: - **Profile name edit** (inline modal or row edit): numeric? no, text input,
91:   trimmed 1–40; cancel/save; error messages.
92: - **App lock toggle** row with subtitle explaining when it locks.
93: - **Lock gate** (`src/components/app-lock-gate.tsx` or in `src/lib/security`):
94:   - Wraps root content after onboarding; when locked renders opaque lock screen;
95:   - listens to `AppState` change to background/inactive and records timestamp;
96:     on return to active, if elapsed ≥ 60 s and app lock enabled → lock;
97:   - cold start with lock enabled starts locked;
98:   - triggers `LocalAuthentication.authenticateAsync({ promptMessage: t(...),
99:     disableDeviceFallback: false })`; on success unlock; on failure show retry
100:     message;
101:   - if no hardware/enrollment when lock is on (e.g., user removed biometrics):
102:     device passcode fallback via same API; if no credential available at all,
103:     show translated configuration error with retry; never silently unlock.
104:   - Lock screen overlay covers tabs/detail content; no snapshot of balances
105:     visible in locked state (covers view).
106:   - Not shown during onboarding (no ledger yet).
107: - **Export section within Settings or dedicated entry** → actions per spec 11.
108: 
109: ---
110: 
111: ## Rules and edge cases
112: 
113: - Toggling app lock on: verify `hasHardwareAsync()` and `isEnrolledAsync()`
114:   (biometric or device passcode support) first; if unavailable show message,
115:   leave off. On success persist `true`; optionally authenticate immediately to
116:   confirm? Not required; do not lock immediately after toggle (stay unlocked
117:   until next cold start/background return).
118: - Toggling off: authenticate successfully first (biometric or passcode
119:   fallback); cancel leaves enabled.
120: - Background:
121:   - app goes background/inactive → record timestamp;
122:   - returns after < 60 s → stay unlocked;
123:   - returns after ≥ 60 s → set locked and prompt;
124:   - OS kills app while backgrounded → next cold start locks (enabled).
125: - Failed or cancelled authentication → remain locked (show localized hint).
126: - Device without any credential fallback when enabled → lock screen explains and
127:   keeps content hidden.
128: - No logging of authentication results or personal data; no storing of
129:   biometric data (handled by OS).
130: - Settings writes failing → revert toggle and show translated error.
131: - Profile name validation: trimmed 1–40, empty rejected with localized error;
132:   Persian/emoji allowed within length.
133: - Rows navigate using Expo Router links; back returns to Settings.
134: - App version from `expo-constants` `expoConfig?.version` (fallback `1.0.0`).
135: - Language change here follows spec 02 restart prompt.
136: - Export rows open sheet/actions; if sharing unavailable show translated error.
137: 
138: ---
139: 
140: ## Acceptance criteria
141: 
142: - **AC-1** *(component)* — Settings tab shows sections: Profile, Appearance,
143:   Security, Data (Accounts, Categories, Budgets, Recurring rules, Export),
144:   About with localized labels in fa/en.
145: - **AC-2** *(unit/component)* — Editing display name trims, validates 1–40,
146:   saves via repository, updates the Home greeting; empty or over-long rejected
147:   with translated error retained input.
148: - **AC-3** *(unit/component)* — Appearance controls persist their settings and
149:   behave per spec 02 (theme, font scale, language, Rial toggle).
150: - **AC-4** *(unit/component)* — Enabling app lock checks hardware/enrollment;
151:   unavailable → translated message and toggle stays off; available → persisted
152:   `appLockEnabled: true`; disabling requires successful authentication.
153: - **AC-5** *(unit, fake timers/AppState)* — With lock enabled, cold start is
154:   locked; returning from background after < 60 s stays unlocked; after ≥ 60 s
155:   locks and prompts; failure/cancel keeps content hidden and allows retry.
156: - **AC-6** *(unit)* — With lock disabled, no lock gate is shown and background
157:   transitions do not prompt.
158: - **AC-7** *(component)* — Every Data row navigates to the correct feature route
159:   (accounts, categories, budgets, recurring, export) and back returns to
160:   Settings.
161: - **AC-8** *(component)* — Lock screen and Settings render correctly RTL/LTR,
162:   light/dark, 200% font scale, 320 pt width with ≥ 44 pt touch targets; lock
163:   screen never shows balances/transactions behind it.
164: - **AC-9** *(component)* — About shows app name and version from config; no
165:   external link or analytics.
166: - **AC-10** *(unit)* — Failed setting write rolls back UI state and surfaces a
167:   translated error; no auth secrets are stored or logged.
168: 
169: ---
170: 
171: ## Mock fields consumed
172: 
173: `Settings.*`, `Ledger.profileName`, `expoConfig.version`, auth availability
174: state (mocked in tests via `expo-local-authentication` jest mock — platform
175: module, allowed to mock). Fixtures: settings defaults/custom, profile with
176: Persian name, long names.
177: 
178: ---
179: 
180: ## Edge cases
181: 
182: - Enabling lock on a device with no passcode/biometrics → message, off.
183: - Biometric enrollment removed after enabling → lock screen falls back to
184:   passcode; if none, retry/configuration message, never unlock.
185: - App backgrounded while on lock screen → timer recomputed; still locked.
186: - Background < 60 s while lock screen already showing → stays locked.
187: - Rapid toggle double-tap; toggle while authentication prompt already open.
188: - Profile name with ZWNJ/emoji; 40 vs 41 chars.
189: - Version undefined in dev → fallback string displayed.
190: - RTL label truncation at 320 pt/200% in settings rows.
191: - Share sheet dismissed (export spec handles).
192: 
193: ---
194: 
195: ## Security notes
196: 
197: - `03-DATA-AT-REST.md` (accepted plaintext AsyncStorage risk, app lock as
198:   deterrence, Android `allowBackup: false` in app.json), `06-PLATFORM-HARDENING.md`
199:   (expo-local-authentication adds iOS Face ID usage string; no other
200:   permissions), `08-PRIVACY-AND-LOGGING.md` (never log profile name, balances,
201:   auth results). No secrets in code; `EXPO_PUBLIC_*` only for dev flags.
202: - Lock gate must be rendered above route content (not as a route that can be
203:   dismissed with back swipe).
204: 
205: ## Test mapping
206: 
207: - repository settings/profile updates: AC-2, AC-3, AC-4 (unit).
208: - lock gate logic with fake timers + AppState mock: AC-5, AC-6 (unit).
209: - settings screen rows/forms + lock screen: AC-1, AC-2, AC-7, AC-8, AC-9
210:   (component).
211: - rollback test: AC-10.
212: 
213: ---
214: 
215: ## Tasks
216: 
217: - [ ] Install `expo-local-authentication`; add iOS Face ID usage text in
218:       `app.json`; set `android.allowBackup: false` (documented).
219: - [ ] Settings screen sections and rows; profile edit modal.
220: - [ ] App-lock gate component at root + AppState timer logic + auth wrapper.
221: - [ ] Wire Data rows to routes and Export actions (spec 11).
222: - [ ] About version + privacy line.
223: - [ ] Translation keys; tests per mapping; manual device pass (Face ID /
224:       passcode / fingerprint emulator if available).
225: 
226: ## References
227: 
228: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
229:   (D08, D12, D23, D25, D37), [`security/03-DATA-AT-REST.md`](../security/03-DATA-AT-REST.md),
230:   `specs/02-APPEARANCE.md`, `specs/11-EXPORT.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\09-ANALYSIS.md"
}
```

Read file D:\_Development\hesabak\docs\specs\09-ANALYSIS.md, lines 1-229
1: # Spec 09 — Analysis (Charts)
2: 
3: Charts screen using **`react-native-chart-kit@7`**. Branch:
4: `feature/analysis` (step 9). Depends on transactions, budgets, and chart
5: prerequisites (skill + package — see `ROADMAP.md`).
6: 
7: ---
8: 
9: ## Scope
10: 
11: ### In scope
12: 
13: - **Chart library:** `react-native-chart-kit` v7 (import modern API from
14:   `react-native-chart-kit/v2`), MIT, pure `react-native-svg`, no Skia/native
15:   module, Expo Go kept working. Only this library; no pie/donut/heatmap charts.
16: - **Skill:** `npx skills add chart-kit/react-native-chart-kit` installed
17:   project-local and committed (D28).
18: - **Screen layout** (Analysis tab):
19:   1. Header + period granularity toggle: **Month / Week** (default Month) for
20:      the trend.
21:   2. **6-period income vs expense trend:** the 6 most recent canonical periods
22:      ending with the current one (current period included). Two series: income
23:      and expense from `periodTotals`. Rendering: grouped bars or two line series
24:      using the library's `BarChart` / `LineChart` with two series; colors from
25:      semantic theme (income/expense tokens), values formatted with locale
26:      formatter.
27:   3. **Category breakdown (expense) for the current period:** breakdown for the
28:      **current period matching the chosen granularity** (Month → this month;
29:      Week → this week) in the canonical calendar, plus an "Uncategorized"
30:      bucket for null categories and payable debt interest attributed to its
31:      category. Sorted spent descending; all categories with spent > 0 shown
32:      (scrollable if long).
33:   4. Summary line(s): income, expense, net for that period.
34: - All numbers respect **Toman/Rial display toggle** (Rial ×10) and **locale
35:   digits**; labels translated; dates/months labeled in the ledger's canonical
36:   calendar (`formatMonthLabel`/week label helpers).
37: - **Compact axis formatting:** values compacted with locale-aware formatter
38:   (e.g. `۱۲.۵ هـ` / `12.5k`) to fit small widths and 200% font scale.
39: - **Empty state:** when there are no transactions in the compared periods,
40:   show a friendly translated message instead of empty axes; when category
41:   breakdown is empty, show "No expenses in this period".
42: - **Web / unsupported:** keep building; static fallback (textual summary/list)
43:   when charts cannot render (web untested — D39j).
44: - Accessibility: each chart exposes an `accessibilityLabel` summary (totals,
45:   period range) with a textual alternative list below/next to it so data is
46:   never chart-only.
47: - Reduced motion: chart selection animations off/static (no auto animation);
48:   no gesture zoom required.
49: 
50: ### Out of scope
51: 
52: - `react-native-livechart`, Skia, `victory-native`, `gifted-charts`, ECharts.
53: - Pie, donut, heatmap, radar, candlestick, real-time charts.
54: - Charts on the dashboard (spec 08 explicitly numbers + budget bars).
55: - Exporting chart images/PDF.
56: - Custom date range picker for analysis, comparisons between arbitrary ranges,
57:   forecasting, budget-vs-actual lines beyond the category bars.
58: - Interactive tooltips beyond what the library provides by default; any
59:   required custom tooltip is a stretch goal, not an AC.
60: 
61: ---
62: 
63: ## User stories
64: 
65: - As a user, I want to see whether my income or my spending has been trending
66:   up over the last six months.
67: - As a user, I want to see which categories consume most of my spending this
68:   month.
69: - As a Persian user, I want month labels in Jalali and Persian digits, in Rial
70:   or Toman per my display setting.
71: - As a VoiceOver/TalkBack user, I want the chart's meaning available as text.
72: 
73: ---
74: 
75: ## Data touched
76: 
77: Pure series builders in `src/lib/finance/selectors/analysis-series.ts`
78: (unit-tested, no UI):
79: 
80: ```ts
81: type TrendPoint = { periodKey: DateString; label: string; income: number; expense: number };
82: buildTrendSeries(data, granularity: 'week' | 'month', today, count = 6): TrendPoint[]
83: 
84: type CategorySpend = { categoryId: string | null; labelKey?: string; label?: string; spent: number };
85: buildCategoryBreakdown(data, granularity: 'week' | 'month', today): CategorySpend[]
86: ```
87: 
88: - Labels are produced by formatters using `ledger.calendar` + settings locale
89:   (month name/year for Jalali or Gregorian; week range label for weeks).
90: - Values passed to chart components are plain integers; formatting functions
91:   (`formatYLabel`, `formatXLabel`, tooltip format) close over locale, currency
92:   display, and compact formatter.
93: - No writes, no repository mutations.
94: 
95: ---
96: 
97: ## Rules
98: 
99: - Chart-kit eslint/type usage: import types from `react-native-chart-kit/v2`;
100:   never `any`; chart props typed via the package's exported types.
101: - All chart components are wrapped in one `analysis` chart wrapper that applies
102:   theme colors, width from `useWindowDimensions` minus padding, height fixed
103:   relative to font scale (larger at 200%), `accessibilityLabel`, and `testID`
104:   only for tests of wrapper (not for querying content in user tests).
105: - Data series use zero baseline (`yDomain` includes 0) so small values are not
106:   exaggerated.
107: - Zero/negative: income and expense are never negative; zero totals show zero
108:   bars.
109: - Number formatting uses shared formatters; don't let the library apply default
110:   `$` or Latin-only labels.
111: - 200% font scale: avoid clipped axis labels — reduce y tick count via
112:   `yTickCount`, compact labels, and allow horizontal scroll/hide labels if
113:   space is insufficient; manual device check required.
114: - Performance: datasets are 6 points + category count (typically < 30), no
115:   memoisation required under React Compiler unless identity matters.
116: - Loading/error/empty states through the same hook pattern as other screens.
117: 
118: ---
119: 
120: ## Screens / components
121: 
122: - `/analysis` route → `AnalysisScreen`:
123:   - summary header
124:   - granularity toggle (Week/Month)
125:   - `TrendChart` (wrapped chart-kit chart; bar or grouped line — implementation
126:     picks the one that renders cleanest in both themes and RTL)
127:   - `CategoryBreakdown` (wrapped chart-kit horizontal BarChart) + textual
128:     category list with amounts and percentages
129:   - textual summary list serving as accessible alternative
130: - Chart wrapper handles web fallback by rendering the textual list only.
131: 
132: ---
133: 
134: ## Acceptance criteria
135: 
136: - **AC-1** *(unit)* — `buildTrendSeries` returns exactly 6 points ending with
137:   the current canonical period, in ascending order, with income/expense values
138:   matching `periodTotals`, for both weeks and months, in both Jalali and
139:   Gregorian calendars (including month/year boundary crossings).
140: - **AC-2** *(unit)* — `buildCategoryBreakdown` sums expense transactions and
141:   payable debt interest in the current period, groups by category with an
142:   uncategorized bucket for null, sorts descending, and excludes transfers,
143:   adjustments, income, receivable interest, and debt principal.
144: - **AC-3** *(component)* — Analysis screen renders both charts with locale
145:   formatted labels and compact axis values; enabling Rial multiplies displayed
146:   values ×10 without changing data; toggling Week/Month rebuilds both charts.
147: - **AC-4** *(component)* — Empty states render translated messages instead of
148:   blank charts when no data exists for the periods; a loading and error state
149:   exist for the screen.
150: - **AC-5** *(unit/component)* — Chart components receive an
151:   `accessibilityLabel` summary and a textual alternatives list is rendered;
152:   numbers follow locale digits.
153: - **AC-6** *(unit)* — Series/data builders never produce `any` and chart
154:   wrappers import only from `react-native-chart-kit/v2`; chart-kit is present in
155:   Jest `transformIgnorePatterns` and tests do not assert SVG internals (they
156:   assert data props / wrapper output).
157: - **AC-7** *(manual)* — On iOS and Android dev build: both charts render in
158:   light/dark, LTR/RTL, 200% font scale, 320 pt width without clipped axis labels
159:   or overlapping text; scrolling works with long category lists; web build
160:   compiles and shows the textual fallback.
161: - **AC-8** *(manual/security)* — The chart skill is committed project-local;
162:   `pnpm audit --prod` clean (chart-kit + `paths-js`); no remote code, no CDN
163:   assets.
164: 
165: ---
166: 
167: ## Mock fields consumed
168: 
169: No new persisted fields. Selectors return: `periodKey`, `label`, `income`,
170: `expense`; `categoryId`, `labelKey`/`label`, `spent`. Fixtures: six months of
171: mixed data with transfer/adjustment/debt noise (to prove exclusion), empty
172: ledger, single-category, many categories (long list), Persian long category
173: names, Rial-sized numbers, week granularity across a Jalali week boundary.
174: 
175: ---
176: 
177: ## Edge cases
178: 
179: - Zero income and zero expense in all 6 periods → empty state.
180: - Current period midway (partial week/month) — included as-is; label marks
181:   current.
182: - Category archived after transactions — breakdown still shows category name
183:   with archived marker/label from stored nameKey/name (historical data keeps
184:   category).
185: - Payable debt interest with null category → Uncategorized; with category →
186:   that category.
187: - Rial display ×10 can produce very large axis values → compact formatting.
188: - Week granularity across year boundary (Jalali 1404→1405 and Gregorian
189:   2026→2027).
190: - Long labels at 200% font scale: truncate with accessible full label.
191: - Locale switch fa↔en while on screen: series rebuild with new labels and
192:   digits; numbers unchanged.
193: - Chart width changes on rotation (orientation locked portrait in app.json but
194:   window may change on tablets/web).
195: 
196: ---
197: 
198: ## Security notes
199: 
200: - Chart library is client-side only; no data leaves the device. Supply chain
201:   reviewed per `security/07-DEPENDENCIES-AND-SUPPLY-CHAIN.md` (D28: chart-kit
202:   7.0.4, MIT, transitive `paths-js@0.4.11`; no native module; no remote
203:   scripts). No logging of financial data.
204: 
205: ## Test mapping
206: 
207: - series builders + formatting: AC-1, AC-2 (unit).
208: - component tests with chart-kit mocked/jest-expo handling: AC-3, AC-4, AC-5,
209:   AC-6.
210: - manual device matrix: AC-7, AC-8.
211: 
212: ---
213: 
214: ## Tasks
215: 
216: - [ ] Install and commit chart-kit skill (project-local).
217: - [ ] Install `react-native-chart-kit@7`; update Jest transform allowlist.
218: - [ ] `analysis-series` selectors + label formatters + tests (units first).
219: - [ ] Chart wrapper components + screen `/analysis` + routes.
220: - [ ] Textual accessible summary + empty/loading/error states + web fallback.
221: - [ ] Translation keys; fixtures; manual device pass; update `TESTING.md`
222:       notes if needed.
223: 
224: ## References
225: 
226: - [`DECISIONS.md`](../DECISIONS.md) (D28, D29, D39j), [`DATA_MODEL.md`](../DATA_MODEL.md),
227:   [`ROADMAP.md`](../ROADMAP.md) prerequisites, chart docs:
228:   `https://chartkit.io/docs/react-native/charts/bar` and `.../line`,
229:   `specs/08-DASHBOARD.md`, `specs/07-BUDGETS.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\12-ACCESSIBILITY-AND-TESTS.md"
}
```

Read file D:\_Development\hesabak\docs\specs\12-ACCESSIBILITY-AND-TESTS.md, lines 1-133
1: # Spec 12 — Accessibility and Tests (Cross-Cutting)
2: 
3: Merge gates that apply to every feature branch. Not a feature screen.
4: 
5: ---
6: 
7: ## Accessibility bar
8: 
9: Required for every UI feature before merge (D30):
10: 
11: | Area | Requirement |
12: | --- | --- |
13: | Labels and roles | Every interactive control has an accessible role (`button`, `tab`, `switch`, `header`, etc.) and a translated `accessibilityLabel` when its visible text is not self-describing (especially icon-only buttons: back, add, archive, mark paid). Fields have visible labels linked to inputs and error messages referenced. |
14: | State | Toggles/switches expose `accessibilityState` (`checked`, `disabled`, `selected`); selected tab/segment exposes selected state; errors announced via `accessibilityLiveRegion` / `role="alert"`. |
15: | Touch targets | ≥ 44 × 44 pt interactive area, including icon buttons and tab bar items. |
16: | Text scaling | Layout survives OS font scale 200% plus app `fontScale: large` without clipped labels, overlapping controls, or hidden actions; no fixed heights on text containers; scroll where content grows. |
17: | Contrast | Text and essential UI pass WCAG AA: 4.5:1 normal text, 3:1 large text and UI components, in light and dark themes using semantic tokens — no hardcoded colors in components. |
18: | Not colour-only | Status (income/expense, negative balance, budget status, overdue, archived, strength, validation) always carries text/sign/icon/shape in addition to colour. |
19: | Direction | Full RTL (`fa`) and LTR (`en`) layouts; focus/reading order follows visual order; icons/arrows mirrored where directional. |
20: | Charts | Each chart has an `accessibilityLabel` summary; a textual alternative (list/summary numbers) is visible or reachable. |
21: | Motion | Respect OS reduce-motion; no essential information conveyed only via animation; no auto-playing looping animation on financial data. |
22: | Screen reader pass | One manual VoiceOver (iOS) or TalkBack (Android) pass per feature: traverse all controls, confirm labels/roles/order and error announcements; record the pass in the PR verification checklist. |
23: 
24: Formal WCAG audit is deferred. Per-feature acceptance criteria include an
25: accessibility AC and the PR checklist includes the screen-reader pass.
26: 
27: Helpers: use gluestack/RNTL queries by role/label in tests; centralized
28: formatters prevent digit/direction mistakes. See
29: [`clean-code/07-ACCESSIBILITY.md`](../clean-code/07-ACCESSIBILITY.md) and
30: [`06-STYLING-RTL-I18N.md`](../clean-code/06-STYLING-RTL-I18N.md).
31: 
32: ---
33: 
34: ## Testing bar
35: 
36: Stack: Jest 30 + `jest-expo` + `@testing-library/react-native` v14 (unit and
37: component), Maestro (native E2E). Details in [`TESTING.md`](../TESTING.md).
38: 
39: ### Per-branch gates
40: 
41: - Every acceptance criterion in the branch's spec has a named test (unit,
42:   component, manual, or Maestro) citing its AC id, e.g.
43:   `it('AC-4: transfer does not change expense total', …)`.
44: - `pnpm test` green; `pnpm typecheck` and `pnpm lint` clean; no `.only`; no
45:   unexplained `.skip`.
46: - Logic coverage ≥ 80% for `src/lib/**` and feature `hooks/` + `api/` (see
47:   `TESTING.md`); components covered by behaviour, not line count.
48: - Fixtures typed against `types.ts`; repository mocked instead of network;
49:   fake timers restored in `afterEach`.
50: - No snapshots of whole screens; no assertions on raw styles/classes; no tests
51:   that cannot fail.
52: - Chart tests assert our series/data model and passed props, not SVG internals.
53: - Repository contract tests exercise each mutation and error path with
54:   fixtures.
55: 
56: ### Test layers
57: 
58: | Layer | Tool | Test |
59: | --- | --- | --- |
60: | Pure logic (validators, money parser, calendar, selectors, serializers, materialization) | Jest | mandatory, AC-named |
61: | Hooks with branching (load/error/mutations, app-lock timer) | Jest + RNTL `renderHook`/fake timers | mandatory for branches |
62: | Components with conditional states (forms, lists, sheets, gates) | RNTL | key behaviours + a11y roles |
63: | Mock/local repository contract | Jest | every method, error modes, atomicity |
64: | Native journeys | Maestro on a development build | 3 flows |
65: 
66: ### Mock/fixture rules
67: 
68: - Fixtures live in `src/lib/finance/mock/fixtures.ts` (plus per-feature
69:   fixtures where needed), typed, deterministic, realistic Persian data.
70: - Cover populated, empty, large values, long Persian text, negative balance,
71:   RTL strings, archived entities.
72: - Dev-only error injection via `EXPO_PUBLIC_MOCK_ERROR=1` (never secrets, never
73:   in production behavior).
74: - No random data unless seeded.
75: 
76: ### Maestro flows (authored after `feature/transactions` lands)
77: 
78: | Flow | Proves | Notes |
79: | --- | --- | --- |
80: | `.maestro/add-expense.yaml` | Add an expense and verify dashboard totals update | clearState or seeded onboarding via known flow steps |
81: | `.maestro/switch-language.yaml` | Language switch updates labels/digits and shows restart prompt | handles both directions of prompt copy |
82: | `.maestro/post-salary.yaml` | Create monthly job (or use fixture state), post materialized salary, see income update | depends on job feature merged |
83: 
84: - Run on a **development build** (not Expo Go), `appId: app.hesabak`.
85: - Flows use visible translated text / accessibility labels, not internal ids.
86: - Screenshots on failure to `.maestro/screenshots/` (never committed).
87: - Onboarding flow may be added once onboarding is merged; the three above are
88:   the v1 minimum.
89: 
90: ### Manual device matrix (Phase 4)
91: 
92: - iOS simulator/device, Android emulator/device, web build compiles.
93: - Light/dark, RTL/LTR, 320 pt width, 200% font scale.
94: - Screen-reader pass per feature (one platform minimum, note which).
95: - App lock: enable, background <60 s, background >60 s, kill and relaunch,
96:   cancelled prompt.
97: - Export: share sheet opens, temp file cleanup checked.
98: 
99: ---
100: 
101: ## Acceptance criteria
102: 
103: - **AC-1** *(manual/checklist)* — Each feature PR records an accessibility
104:   pass: labels/roles, touch targets, 200% scale, contrast, non-colour statuses,
105:   RTL/LTR, and one screen-reader traversal.
106: - **AC-2** *(unit/process)* — Every AC in the feature's spec maps to a named
107:   test or manual step in the PR description; no unmapped AC.
108: - **AC-3** *(CI/command)* — `pnpm typecheck`, `pnpm lint`, `pnpm test`,
109:   `pnpm exec expo-doctor`, and `pnpm audit --prod` are clean before merge.
110: - **AC-4** *(unit)* — Coverage on logic modules ≥ 80%; no `.only`; skipped
111:   tests only with a linked issue.
112: - **AC-5** *(e2e)* — The three Maestro flows exist under `.maestro/` and pass
113:   on a development build.
114: - **AC-6** *(manual)* — Device matrix pass completed and recorded in the PR.
115: 
116: ---
117: 
118: ## Tasks per branch
119: 
120: - [ ] Add/extend fixtures for new entities and edge states.
121: - [ ] Unit tests for new pure logic (AC-named).
122: - [ ] Component tests for conditional states and a11y roles.
123: - [ ] Translate all new strings in both `en.ts` and `fa.ts`.
124: - [ ] Screen-reader pass and 200% / 320 pt / RTL / dark check.
125: - [ ] Update feature `README.md` with final field list.
126: - [ ] Run full verification sequence; record results in PR.
127: 
128: ## References
129: 
130: - [`TESTING.md`](../TESTING.md), [`DEVELOPMENT_PIPELINE.md`](../DEVELOPMENT_PIPELINE.md),
131:   [`clean-code/07-ACCESSIBILITY.md`](../clean-code/07-ACCESSIBILITY.md),
132:   [`clean-code/08-REVIEW-CHECKLIST.md`](../clean-code/08-REVIEW-CHECKLIST.md),
133:   [`security/`](../security/).

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\LOCALIZATION.md"
}
```

Read file D:\_Development\hesabak\docs\LOCALIZATION.md, lines 1-173
1: # Localization: Language, Calendar, Currency, Digits, RTL
2: 
3: Rules for every user-facing string, number, date, and direction in the app. Read
4: together with [`specs/02-APPEARANCE.md`](./specs/02-APPEARANCE.md) and
5: [`DECISIONS.md`](./DECISIONS.md) (D10, D11, D23).
6: 
7: ---
8: 
9: ## Languages
10: 
11: - Two locales: `fa` (Persian, RTL) and `en` (English, LTR).
12: - Source of truth: `src/lib/i18n/types.ts` derives `TranslationKey` from
13:   `en.ts`; `fa.ts` is typed `Dictionary` so a missing or extra key fails
14:   typecheck.
15: - Components never contain user-facing literals. Dynamic values are passed as
16:   `t('key', { name })` parameters.
17: - Device detection (`detectLocale`) maps device language `fa` → `fa`, otherwise
18:   `en`. Onboarding lets the user change it before completing; the choice is
19:   stored in the ledger's settings.
20: 
21: ### Key namespaces
22: 
23: Existing: `common.*`, `tabs.*`, `auth.*`, `home.*`.
24: 
25: Add per feature (examples, exact names finalized when the feature is coded):
26: 
27: | Namespace | Owner |
28: | --- | --- |
29: | `onboarding.*` | onboarding |
30: | `settings.*`, `appearance.*` | settings / appearance |
31: | `accounts.*`, `categories.*` | finance core |
32: | `tx.*` (form, types, actions, errors) | transactions |
33: | `jobs.*`, `hours.*` | jobs |
34: | `recurring.*`, `debts.*` | recurring |
35: | `budgets.*` | budgets |
36: | `dashboard.*` | dashboard |
37: | `analysis.*` | analysis |
38: | `export.*` | export |
39: | `categories.expense.*`, `categories.income.*` | seeded category names |
40: 
41: `tabs.explore` is removed together with the explore route.
42: 
43: ---
44: 
45: ## Canonical calendar (fixed per ledger)
46: 
47: ```
48: ledger.calendar: 'jalali' | 'gregorian'
49: ```
50: 
51: - Chosen during onboarding; default follows the selected language at that step:
52:   `fa` → `jalali`, `en` → `gregorian`. The user can change it **only** in
53:   onboarding.
54: - Calendar is a property of the data, not of the UI language. It determines:
55:   - what "today" is for the day view / daily budgets,
56:   - week boundaries (Jalali: Saturday–Friday; Gregorian: Monday–Sunday),
57:   - month and year boundaries,
58:   - period keys used by budgets, analysis buckets, and salary idempotency,
59:   - date labels in pickers and lists.
60: - Switching language never changes any boundary, total, or budget status. Only
61:   labels and digits change.
62: 
63: ### Formatting dates
64: 
65: `src/lib/i18n/formatters.ts` currently selects the calendar from the locale
66: (`fa` → `fa-IR-u-ca-persian`, else Gregorian). **This violates D10 and must be
67: refactored** when finance core lands:
68: 
69: ```ts
70: formatDate(value: Date | string, locale: Locale, calendar: Calendar, options?): string
71: ```
72: 
73: - The calendar picker (`Intl` locale-name extensions) comes from `calendar`:
74:   - `jalali`: `fa-IR-u-ca-persian` for digits/labels when locale is `fa`, and
75:     Latin transliteration when locale is `en` (e.g. `1405/08/29` or
76:     `1405-08-29`; exact pattern fixed by formatter options).
77:   - `gregorian`: `en-US` dates; for `fa` locale, Persian digits applied to the
78:     Gregorian date (e.g. `۲۰۲۶/۱۲/۲۰`).
79: - Digits always follow **locale** (`fa` → Persian digits `۰۱۲۳۴۵۶۷۸۹`, `en` →
80:   Latin digits), never the calendar.
81: - Internal/storage/export formats stay Gregorian ISO dates with ASCII digits.
82: 
83: ### Date picker
84: 
85: One shared calendar-aware modal component (see
86: [`specs/04-TRANSACTIONS.md`](./specs/04-TRANSACTIONS.md) and D27):
87: 
88: - Three `@expo/ui` pickers: year, month, day, using our own conversion helpers
89:   and month lengths (Jalali leap years handled by the conversion module).
90: - Labels translated; digits per locale; RTL layout for `fa`.
91: - Both calendars are supported by the same component; no third-party picker.
92: 
93: ### Calendar implementation
94: 
95: - Own conversion module in `src/lib/finance/calendar/` (`jalali.ts`, helpers)
96:   with unit tests against known dates, leap years, and month lengths; no
97:   external date library.
98: - All period math (`startOfPeriod`, `endOfPeriod`, `addPeriods`, `periodKey`,
99:   `occurrencesBetween`) takes `calendar` explicitly. No implicit "today"
100:   calendar.
101: 
102: ---
103: 
104: ## Currency and money display
105: 
106: - Canonical storage: **integer Toman** (`number`, `Number.isSafeInteger`), signed
107:   only for opening balances and adjustments; transaction amounts are non-negative
108:   integers except adjustments.
109: - Currency: one per ledger, default `toman`; no conversion, no mixed currency.
110: - Display setting `currencyDisplay: 'toman' | 'rial'`:
111:   - `toman`: render `formatCurrency(amount, locale)` (`۱۲٬۵۰۰ تومان` /
112:     `12,500 Toman`).
113:   - `rial`: render `amount × 10` with the Rial label (`۱۲۵٬۰۰۰ ریال` /
114:     `125,000 Rials`). Exact integer multiplication; no rounding.
115: - Inputs are always Toman. No input field accepts Rial; no decimal amounts are
116:   accepted. Rial toggle affects display only (including charts, lists, budgets,
117:   salary hints). Exports stay Toman (see `specs/11-EXPORT.md`).
118: - Formatting is one module (`src/lib/i18n/formatters.ts` or a finance
119:   formatter); never string-concatenate currency in components.
120: - Compact chart labels use a compact formatter (e.g. `۱۲.۵ هـ` / `12.5k`) that
121:   still respects digits and RTL. Exact unit strings chosen at implementation.
122: 
123: ---
124: 
125: ## RTL
126: 
127: - Direction follows the UI language: `fa` → RTL, `en` → LTR.
128: - Styling uses logical properties (`start`/`end`, `ms-`/`me-`, row direction)
129:   and NativeWind logical utilities. No left/right hardcoding. See
130:   [`clean-code/06-STYLING-RTL-I18N.md`](./clean-code/06-STYLING-RTL-I18N.md).
131: - Native layout direction requires `I18nManager.forceRTL(true/false)` plus
132:   `allowRTL(true)`; React Native cannot flip an already-running layout.
133: - Switching language that flips direction shows a blocking prompt: "Restart to
134:   apply right-to-left layout" with a **Restart** action (uses
135:   `expo-updates.reloadAsync()` if available, otherwise asks the user to close and
136:   reopen the app; `expo-updates` is not installed yet — decided in appearance
137:   step). Until restart, strings update in the current direction; layout flips
138:   after relaunch.
139: - Switching `fa` ↔ `en` always updates labels/digits immediately; only the
140:   direction change needs the restart prompt. Persian text inside LTR is wrapped
141:   with appropriate direction where mixed content appears.
142: - Charts (chart-kit) stay LTR internally; axis labels use the locale formatter;
143:   the chart container respects the screen direction (RTL chart order handled by
144:   reversing data at the presentation layer if needed).
145: 
146: ---
147: 
148: ## Number and string rules
149: 
150: - Numbers: grouping and digits by locale via `Intl.NumberFormat`.
151: - Negative amounts use the locale minus formatting (Intl output), never
152:   hand-built `-`.
153: - Dates in lists: relative labels (`Today`, `Yesterday`) translated; absolute
154:   dates formatted with calendar + locale.
155: - Counters/plurals: simple `{count}` patterns until a plural need appears in both
156:   languages; no hardcoded grammar in components.
157: - ZWNJ (نیم‌فاصله) is preserved in Persian strings and fixtures.
158: - Text fields accept both Persian and Latin digits on input; the numeric parser
159:   normalizes Persian/Arabic-Indic digits to ASCII, strips grouping separators,
160:   and outputs an integer Toman value or a typed error.
161: 
162: ---
163: 
164: ## Verification
165: 
166: - Unit tests for every formatter: both locales × both calendars × both currency
167:   displays, including negative numbers and zero.
168: - Dictionary parity test (exists) fails on missing/extra keys.
169: - A unit test asserts `formatDate` uses the passed calendar, not the locale.
170: - Visual/manual pass for RTL on every screen: margins, icons, back arrows,
171:   pickers, chart labels, and 200% font scale.
172: - No test asserts strings hardcoded in a component; tests import the dictionary
173:   or query by role/label.

---

## Assistant

_Thinking:_

We have a solid understanding. Need to wait for subagents' results before finalizing. Meanwhile read remaining specs quickly for constraints: 03-ACCOUNTS, 05-JOBS, 06-RECURRING, 07-BUDGETS, 11-EXPORT, maybe GLOSSARY/DATA_MODEL for domain. Also check current components/design (form-field, auth-shell, button) and .agents skills references for @expo/ui to plan components properly (universal.md). Also check if @expo/ui version ~58.2.0 supports universal components. Read the reference docs.

Also need to consider user's stack has both gluestack and nativewind and @expo/ui, React Aria, expo-symbols. For a design plan, we should decide component strategy. The injected skills strongly say prefer @expo/ui for sheets/pickers/sliders/toggles/lists. But universal layer may be limited (universal.md). We'll read to know what's available in SDK 58. Also, docs currently say charts with react-native-chart-kit and date picker with @expo/ui pickers. Could conflict with universal components. Let's read skill references.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\.agents\\skills\\expo-ui\\references\\universal.md"
}
```

Read file D:\_Development\hesabak\.agents\skills\expo-ui\references\universal.md, lines 1-104
1: # Universal `@expo/ui` components
2: 
3: > Requires Expo SDK 56+.
4: 
5: Universal components are a single-API layer over the platform-native UI toolkits: Jetpack Compose on Android, SwiftUI on iOS, and `react-native-web` / `react-dom` on web. You write one component tree that runs unmodified on all three platforms while keeping a native look and feel — no `.ios.tsx` / `.android.tsx` split.
6: 
7: ## Usage
8: 
9: Import everything, including `Host`, from the package root (`@expo/ui`). Every tree must be wrapped in `Host`.
10: 
11: ```tsx
12: import { Host, Column, Button, Text } from '@expo/ui';
13: 
14: <Host matchContents>
15:   <Column>
16:     <Text>Hello</Text>
17:     <Button onPress={() => alert('Pressed!')}>Press me</Button>
18:   </Column>
19: </Host>;
20: ```
21: 
22: ## Components
23: 
24: | Category | Components |
25: |----------|------------|
26: | Container | `Host` (required root wrapper) |
27: | Layout | `Column`, `Row`, `Spacer`, `ScrollView` |
28: | Display | `Text`, `Icon` |
29: | Controls | `Button`, `Switch`, `Checkbox`, `Slider`, `TextInput`, `Picker` |
30: | Disclosure & presentation | `BottomSheet`, `Collapsible` |
31: | Collections & forms | `List` (with `ListItem`), `FieldGroup` |
32: 
33: > **`List` is not suitable for large lists.** Each `ListItem` is a JSX node processed on the JS thread — for large datasets this causes noticeable slowdowns.
34: 
35: ## TextInput and useNativeState
36: 
37: `TextInput` from `@expo/ui` is **not like React Native's TextInput** — its `value` and `selection` props take an `ObservableState` object (from `useNativeState`), not a plain string. This is what enables synchronous, flicker-free updates: when the user types, `onChangeText` runs as a worklet on the UI thread and writes directly to `value` without a React render cycle.
38: 
39: Requires `react-native-worklets`. Without it the worklet directive has no effect and flickering remains.
40: 
41: ```tsx
42: import { Host, TextInput, useNativeState } from '@expo/ui';
43: import { useCallback } from 'react';
44: 
45: export default function MyInput() {
46:   const text = useNativeState('');
47: 
48:   const handleChangeText = useCallback((value: string) => {
49:     'worklet';
50:     // transform synchronously on the UI thread — no React re-render
51:     text.value = value === 'Hello' ? 'World' : value;
52:   }, [text]);
53: 
54:   return (
55:     <Host matchContents>
56:       <TextInput value={text} onChangeText={handleChangeText} placeholder="Type here" />
57:     </Host>
58:   );
59: }
60: ```
61: 
62: Docs — https://docs.expo.dev/versions/latest/sdk/ui/universal/textinput/index.md
63: 
64: ## BottomSheet
65: 
66: `BottomSheet` is a universal slide-up sheet. Control it with `isPresented` / `onDismiss` — **not** `isOpen`, `isOpened`, `onIsOpenedChange`, or `onChange` (those belong to other sheet APIs; the universal `BottomSheet` does not accept them). `snapPoints` is optional and accepts `'half'`, `'full'`, `{ fraction }`, or `{ height }`; when omitted the sheet auto-sizes to its content.
67: 
68: ```tsx
69: import { Host, BottomSheet, Column, Button, Text } from '@expo/ui';
70: import { useState } from 'react';
71: 
72: export default function MapScreen() {
73:   const [isOpen, setIsOpen] = useState(false);
74: 
75:   return (
76:     <Host>
77:       <Button onPress={() => setIsOpen(true)}>Show details</Button>
78:       <BottomSheet
79:         isPresented={isOpen}
80:         onDismiss={() => setIsOpen(false)}
81:         snapPoints={['half', 'full']}
82:       >
83:         <Column>
84:           <Text>Sheet content</Text>
85:           <Button onPress={() => setIsOpen(false)}>Close</Button>
86:         </Column>
87:       </BottomSheet>
88:     </Host>
89:   );
90: }
91: ```
92: 
93: > **Don't confuse the universal `BottomSheet` with the drop-in `@gorhom/bottom-sheet` replacement** (`@expo/ui/community/bottom-sheet`). They are different components with different APIs. Use the universal one when building new UI; use the drop-in only when migrating an existing `@gorhom/bottom-sheet` integration. See `./drop-in-replacements.md`.
94: 
95: ## Confirming the API
96: 
97: `@expo/ui` is versioned with the Expo SDK (e.g. `56.0.x` for SDK 56) and its API can change between SDK versions, so the **installed package's TypeScript types (`.d.ts`) are the most reliable source of truth** — they match the version in your project, while the docs track latest. Read the relevant component's `.d.ts` from the installed `@expo/ui` package in `node_modules`. Use the docs as the human-readable reference:
98: 
99: - Overview — https://docs.expo.dev/versions/latest/sdk/ui/universal/index.md
100: - Per component — https://docs.expo.dev/versions/latest/sdk/ui/universal/{component-name}/index.md
101: 
102: ## When to drop down to a platform-specific layer
103: 
104: Choose universal components whenever they cover the requirement. Drop down to `@expo/ui/swift-ui` or `@expo/ui/jetpack-compose` only when the universal API doesn't expose the component, modifier, or platform-specific behavior you need — accepting the per-platform file split that requires. See `./swift-ui.md` and `./jetpack-compose.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\07-BUDGETS.md"
}
```

Read file D:\_Development\hesabak\docs\specs\07-BUDGETS.md, lines 1-226
1: # Spec 07 — Budgets
2: 
3: Spending limits per period. Branch: `feature/budgets`. Depends on finance core,
4: transactions, and categories.
5: 
6: ---
7: 
8: ## Scope
9: 
10: ### In scope
11: 
12: - Budget types:
13:   - **Overall** (one per period type) and **per-category** (optional, expense
14:     categories only).
15:   - Period types: `daily | weekly | monthly` in the ledger's canonical
16:     calendar (Jalali week starts Saturday, Gregorian week starts Monday).
17:   - Amount: integer Toman > 0.
18: - Create/edit/archive/unarchive budgets from `/budgets`.
19: - Uniqueness: at most one non-archived budget per `(scope, categoryId, period)`.
20: - Budgets apply from the period containing `createdAt` onward; editing the
21:   amount changes current and future periods; no rollover of unspent amounts;
22:   no historical copies.
23: - Progress: `spent` and `status` (`ok | at-limit | over-budget`) computed from
24:   the period containing the selected day; expenses only (expense transactions +
25:   payable debt interest). Transfers, adjustments, income, and debt principal
26:   never count.
27: - Over-budget is a visual state only: distinct text label + icon/shape + colour;
28:   no notifications or blocking.
29: - Category budgets are independent of the overall budget; both can be exceeded.
30: - Archived categories: existing category budgets keep computing with an
31:   "archived" marker; no new budget can target an archived category.
32: - Budget management screen with active list and archived section; each row
33:   shows period, limit, spent this period, progress bar, status.
34: - Dashboard shows overall budget progress for the selected period type plus up
35:   to two category budgets (spec 08).
36: 
37: ### Out of scope
38: 
39: - Rollover/unspent carry-over, transfers between budgets, income budgets,
40:   yearly budgets, budget templates.
41: - Notifications, warnings outside the app, lock-screen widgets.
42: - Forecasting, projections, suggestions, auto-generated budgets.
43: - Per-account budgets, shared budgets, multiple currencies.
44: - Retroactive budget history (no stored per-period budget snapshots).
45: 
46: ---
47: 
48: ## User stories
49: 
50: - As a user, I want one daily/weekly/monthly overall limit so I can see at a
51:   glance how much room is left.
52: - As a user, I want a separate cap for food or transport without it reducing my
53:   overall budget.
54: - As a user, I want to know immediately when I cross a limit, with a clear
55:   label not just a red bar.
56: - As a user, I want a budget on a category I archived later to keep working,
57:   while new budgets can't pick archived categories.
58: 
59: ---
60: 
61: ## Data touched
62: 
63: `Budget` (see `DATA_MODEL.md`):
64: 
65: ```ts
66: type BudgetInput = {
67:   scope: 'overall' | 'category';
68:   categoryId: string | null;    // required iff scope 'category' (expense)
69:   period: BudgetPeriod;
70:   amount: number;               // integer > 0
71: };
72: ```
73: 
74: Repository: `saveBudget` (create/update), `archiveBudget`, `unarchiveBudget` (or
75: saveBudget with archived flag).
76: Selectors:
77: 
78: - `budgetSpent(data, budget, selectedDay)` → integer Toman
79: - `budgetStatus(budget, spent)` → `{ status, remaining, ratio }`
80: - `activeBudgetsForPeriod(data, period)` — overall + category budgets
81: - `topCategoryBudgets(data, selectedDay, count = 2)` — the "two most-used"
82:   definition: active category-scope budgets of the matching period type sorted
83:   by `spent` descending in the selected period; tie-break by `ratio` descending,
84:   then `createdAt` ascending.
85: 
86: ---
87: 
88: ## Rules
89: 
90: - Amount: integer Toman > 0; required. Non-integer/zero/negative rejected.
91: - Scope category requires an active expense category of `kind === 'expense'` at
92:   creation; income categories not offered. Editing a category budget keeps its
93:   category unless the user changes to another active expense category; can't
94:   switch to an archived one.
95: - Same `(scope, categoryId, period)` non-archived duplicate rejected with a
96:   message ("An active budget for this period already exists").
97: - Budget progress period is the canonical-calendar period containing the
98:   selected day (today by default on the budgets screen; selected day on the
99:   dashboard switcher for dashboard cards). Daily budget uses that day; weekly
100:   uses the canonical week; monthly uses the canonical month.
101: - `spent` counts only expense transactions with `date` in that period with
102:   matching `categoryId` (for category budgets; `null` never matches) plus
103:   payable `debt_payment.interest` attributed to its `categoryId` (if that
104:   matches). Uncategorized expenses count toward the overall budget only.
105: - Status: `over-budget` when spent > amount; `at-limit` when spent === amount;
106:   `ok` otherwise. `remaining` may be negative (show overspent amount).
107: - Progress display: bar width clamped 0–100% (over shows full + over marker),
108:   percent/text and label; not colour-only.
109: - Editing amount applies immediately to the current period and all future
110:   periods (no history). Archived budgets are excluded from dashboard/most-used
111:   but visible in archived list; unarchive re-activates (duplicate check on
112:   unarchive).
113: - Budgets created mid-period apply starting with the period containing
114:   `createdAt` (i.e. immediately for the current period).
115: - Archived category: budget remains active with marker; can still be edited
116:   (amount/period) keeping the archived category, or archived.
117: 
118: ---
119: 
120: ## Screens
121: 
122: - **Budgets screen** (`/budgets`, reachable from Settings and dashboard budget
123:   cards):
124:   - Active budgets grouped by period type or list with period chip; each row:
125:     category name or "Overall", period chip, `spent / limit` formatted (Rial
126:     display respected), progress bar + status label/icon, over-budget marker.
127:   - Add budget button; edit/archive actions; archived section with unarchive.
128:   - Empty state explaining budgets with "Add budget".
129: - **Add/Edit budget form** (modal route or inline):
130:   - Scope toggle Overall / Category; category picker (active expense categories
131:     only; archived marker when editing existing archived one), period segmented
132:     Daily / Weekly / Monthly, amount numeric field with Toman suffix.
133:   - Inline validation; duplicate error; save/cancel.
134: - **Dashboard budget cards** (spec 08): overall budget (selected period type)
135:   and up to two category budgets computed with the same selectors; tap opens
136:   `/budgets` (or specific budget edit).
137: 
138: ---
139: 
140: ## Acceptance criteria
141: 
142: - **AC-1** *(unit)* — Budget validation requires amount integer > 0, valid
143:   period, category scope with active expense category, overall with null
144:   category, and rejects duplicate active `(scope, categoryId, period)`.
145: - **AC-2** *(unit)* — `budgetSpent` counts expense transactions and payable
146:   debt interest in the canonical-calendar period and excludes transfers,
147:   adjustments, income, receivable interest, and debt principal.
148: - **AC-3** *(unit)* — Period boundaries for daily/weekly/monthly follow the
149:   ledger calendar for both Jalali and Gregorian (week start Saturday vs Monday;
150:   Jalali month lengths/leap).
151: - **AC-4** *(unit)* — Status is `ok`/`at-limit`/`over-budget` on `<`, `=`, `>`
152:   comparisons; remaining may be negative; no rollover from previous periods.
153: - **AC-5** *(unit)* — A budget applies from its creation period onward; edits
154:   change the current period and future periods only; no historical budget
155:   snapshots exist.
156: - **AC-6** *(unit/component)* — Archived category budgets keep computing spent
157:   and status with an archived marker; archived categories are not offered for
158:   new budgets; switching a budget to an archived category is rejected.
159: - **AC-7** *(unit)* — `topCategoryBudgets` returns at most two active category
160:   budgets of the selected period type ordered by spent descending with the
161:   documented tie-breakers.
162: - **AC-8** *(component)* — Budgets screen and form render translated labels,
163:   formatted amounts (Toman/Rial, locale digits), locale dates, progress and
164:   status not by colour alone, light/dark, RTL/LTR, 200% scale, 320 pt width.
165: - **AC-9** *(component)* — Archiving hides a budget from active list/dashboard
166:   and unarchiving restores it subject to the duplicate check; failed writes roll
167:   back and show a translated error.
168: 
169: ---
170: 
171: ## Mock fields consumed
172: 
173: Budget: `id`, `scope`, `categoryId`, `period`, `amount`, `archived`,
174: `createdAt`, plus computed `spent`, `remaining`, `ratio`, `status`. Fixtures:
175: over-budget, at-limit, ok; daily/weekly/monthly; overall + multiple categories;
176: archived category budget; archived budget; zero-spend new period; rial/large
177: values; long Persian category names.
178: 
179: ---
180: 
181: ## Edge cases
182: 
183: - Spending exactly equals the limit (`at-limit` distinct from `over-budget`).
184: - New month started with zero spending (fresh progress, no carry-over).
185: - Category budget with no matching transactions.
186: - Daily budget on a day with several transactions; weekly budget spanning a
187:   Jalali week starting Saturday vs Gregorian Monday.
188: - Editing amount below current spend → instantly over-budget.
189: - Budget period changed to one that would duplicate another active budget →
190:   rejected.
191: - Archived category budget edited later; unarchive category restores picker.
192: - Deleting/archiving all budgets → dashboard shows "Set a budget" state.
193: - Persian digit amount input; huge amount above safe integer rejected.
194: - Concurrent writes from two screens → storage queue serializes; duplicate check
195:   applied before write.
196: 
197: ---
198: 
199: ## Security notes
200: 
201: - Only preferences-like amounts; `05-INPUT-AND-VALIDATION.md` for numeric
202:   parsing; no logging of budget amounts (`08-PRIVACY-AND-LOGGING.md`).
203: 
204: ## Test mapping
205: 
206: - validators + selectors + period math: AC-1, AC-2, AC-3, AC-4, AC-5, AC-6,
207:   AC-7 (unit).
208: - budget screens/form: AC-6, AC-8, AC-9 (component).
209: - repository duplicate/archive/unarchive: AC-1, AC-9 (unit).
210: 
211: ---
212: 
213: ## Tasks
214: 
215: - [ ] Budget types, validators, duplicate rules.
216: - [ ] Selectors added to `src/lib/finance/selectors/` (spent/status/top list).
217: - [ ] Repository save/archive/unarchive methods.
218: - [ ] Budgets screen + form route + archived section.
219: - [ ] Dashboard budget card integration in spec 08.
220: - [ ] Translation keys; fixtures; tests per mapping.
221: 
222: ## References
223: 
224: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
225:   (D16, D21, D23, D34, D39h), `specs/06-RECURRING-AND-DEBTS.md`,
226:   `specs/08-DASHBOARD.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\06-RECURRING-AND-DEBTS.md"
}
```

Read file D:\_Development\hesabak\docs\specs\06-RECURRING-AND-DEBTS.md, lines 1-311
1: # Spec 06 — Recurring Rules and Debts
2: 
3: Bills, subscriptions, and debts in both directions. Branch: `feature/recurring`.
4: Depends on transactions (04) and accounts/categories (03).
5: 
6: ---
7: 
8: ## Scope
9: 
10: ### In scope
11: 
12: - One recurring entity with kinds **bill | subscription | debt**, each with:
13:   - `direction: payable | receivable`
14:   - `title` (1–60), optional `counterparty` (≤ 60)
15:   - **required bound account** (`accountId`; active at creation; default first
16:     active account; mark-paid never asks for an account — D32)
17:   - optional category (expense category for bills/interest; for receivable
18:     bill/subscription the created income uses categoryId as income category?)
19:     **Rule:** bills/subscriptions use an expense category when payable and an
20:     income category when receivable; debts use an expense category for payable
21:     interest and an income category for receivable interest.
22:   - `cadence: daily | weekly | monthly | yearly`, `interval ≥ 1`, `startDate`,
23:     optional `endDate ≥ startDate`
24:   - `paused`, `completedAt`, `archived`
25:   - bills/subscriptions: `amount` (expected per occurrence, integer > 0)
26:   - debts: `principalTotal` (integer > 0)
27: - One **current due date** pointer (`currentDueDate`, initialized to
28:   `startDate`); no backlog. Overdue if `currentDueDate < today`; due if
29:   `currentDueDate ≤ today`. One item per rule in every due list.
30: - **Mark paid** flow from rule detail or dashboard:
31:   - bills/subscriptions payable → creates an `expense` (amount prefilled from
32:     rule, editable; bound account; category from rule; `recurringId`,
33:     `occurrenceDate`)
34:   - bills/subscriptions receivable → creates an `income` (same linkage)
35:   - debts → creates `debt_payment` with `principal` (≤ remaining, default
36:     remaining) and `interest` (≥ 0, default 0; at least one > 0); payable =
37:     money out of account; receivable = money in; interest category from rule
38:   - settlement date ≤ today (default today), record `occurrenceDate` =
39:     settled pointer date; advance pointer by `interval × cadence` from the
40:     settled occurrence (not from settlement date)
41:   - debt completes when remaining principal = 0 (`completedAt` set; not due)
42:   - rule completes when `endDate` set and next occurrence after advancing would
43:     exceed `endDate`
44: - Pause/resume; paused rules are not due and do not advance. Completion is
45:   automatic only on debt payoff or end-date passage.
46: - Edit rule (not retroactive: existing generated transactions unchanged).
47: - Archive rule with generated history; delete allowed only with no generated
48:   history.
49: - Due lists:
50:   - Expenses tab section: payable bills/subscriptions/debts with status
51:     (overdue/due soon/upcoming).
52:   - Incomes tab section: receivable rules.
53:   - Recurring index screen lists all rules with filters.
54: - Mark-paid errors roll back entirely (no pointer advance without transaction).
55: 
56: ### Out of scope
57: 
58: - Amortization schedules, interest-rate modeling, automatic interest
59:   calculation.
60: - Bank auto-pay, push notifications, reminders, background scheduling.
61: - Editing a rule's cadence retroactively adjusting the pointer beyond
62:   re-anchoring to `currentDueDate` (editing schedule leaves `currentDueDate`
63:   unchanged; optionally a "next due date" field lets the user adjust it).
64: - Multiple accounts per rule, split payments, partial principal with unpaid
65:   remainder as new rule (payments are partial against same rule).
66: - Backlog of missed occurrences.
67: - Calendar exceptions / hijri conversions beyond Jalali/Gregorian.
68: 
69: ---
70: 
71: ## User stories
72: 
73: - As a user with monthly rent, I want to mark it paid in one tap and see the
74:   expense counted in my budget.
75: - As a user who missed two months of a bill, I don't want two overdue alerts; I
76:   want one due item and to settle one occurrence at a time.
77: - As someone who lends money to a friend, I want to record what they owe and
78:   mark partial repayments, distinguishing principal from any interest.
79: - As a user who is owed a bill reimbursement, I want marking it received to
80:   create income.
81: 
82: ---
83: 
84: ## Data touched
85: 
86: `RecurringRule` (see `DATA_MODEL.md`), generated `expense` / `income` /
87: `debt_payment` transactions, bound `Account`, `Category`.
88: 
89: ```ts
90: type RecurringRuleInput = {
91:   kind: RecurringKind; direction: RecurringDirection;
92:   title: string; counterparty: string | null;
93:   accountId: string; categoryId: string | null;
94:   amount: number | null;          // bills/subscriptions; null for debt
95:   principalTotal: number | null;  // debt; null otherwise
96:   cadence: Cadence; interval: number;
97:   startDate: DateString; endDate: DateString | null;
98:   currentDueDate?: DateString;    // optional on edit to re-anchor pointer
99: };
100: 
101: type SettleRecurringInput = {
102:   occurrenceDate: DateString;     // must equal rule.currentDueDate
103:   settledDate: DateString;        // ≤ today, default today
104:   amount?: number;                // bill/subscription override, integer > 0
105:   principal?: number;             // debt
106:   interest?: number;              // debt
107:   accountId: string;              // must equal rule.accountId (fixed)
108:   note: string | null;
109: };
110: ```
111: 
112: Repository: `saveRecurringRule`, `settleRecurringOccurrence`,
113: `pauseRecurringRule`, `archiveRecurringRule`, `deleteRecurringRule`.
114: Selectors: `isDue`, `isOverdue`, `dueInNextDays(rules, today, n)`,
115: `debtRemaining`, `debtsSummary`.
116: 
117: ---
118: 
119: ## Cadence arithmetic (canonical calendar)
120: 
121: - `daily`: add `interval` days.
122: - `weekly`: add `interval × 7` days from the occurrence date (week position
123:   preserved; canonical week boundaries only affect display grouping).
124: - `monthly`: add `interval` months in the canonical calendar, clamping day to
125:   month length (e.g. 31 → 30, 29 Esfand → 29/30 depending on leap).
126: - `yearly`: add `interval` years, clamping day to month length (29 Esfand in
127:   non-leap year → 29 Esfand? Jalali: 30 Esfand only in leap year → clamp to
128:   29 Esfand; Gregorian Feb 29 → Feb 28).
129: - Pointer advances from the settled occurrence date each time, so mark-paid is
130:   deterministic.
131: - Paused rules keep their pointer.
132: 
133: ---
134: 
135: ## Screens
136: 
137: - **Recurring index** (`/recurring`): grouped active rules by kind/direction
138:   with status chips (overdue, due, upcoming, paused, completed, archived);
139:   Add rule button.
140: - **Add/Edit rule form** (`/recurring/new`, from detail): kind segmented
141:   (Bill/Subscription/Debt), direction segmented (I owe / Owed to me), title,
142:   counterparty, amount or principal total, account picker (active), category
143:   picker (kind matching direction, optional), cadence + interval, start date
144:   (date picker), end date optional, payday-free schedule preview ("next due"
145:   localized date), pause toggle on edit.
146: - **Rule detail** (`/recurring/[id]`): summary (amount/principal remaining,
147:   schedule, account, category, status), Mark paid button (primary when due),
148:   Pause/Resume, Edit, Archive, Delete only when no generated history; history
149:   list of generated transactions.
150: - **Mark paid sheet** (modal route or bottom sheet):
151:   - Shows occurrence date (localized), fixed account row (no picker, D32),
152:     settlement date picker (default today, ≤ today),
153:     amount (bills/subs; prefilled rule amount) or principal + interest fields
154:     (debts; shows remaining principal; principal capped at remaining),
155:     category display with archived marker when applicable, note optional.
156:   - Inline validation, translated errors, confirm button disabled while saving.
157:   - On success: creates transaction, advances pointer, closes sheet and updates
158:     lists.
159: - **Due list widget** shared with dashboard (spec 08): rows with rule title,
160:   due date/overdue day count, amount, bound account name, Mark paid button.
161: - **Expenses/Incomes tab sections**: rule entries by direction with quick mark
162:   paid.
163: 
164: ---
165: 
166: ## Rules and edge cases
167: 
168: - Required fields: title trimmed 1–60; counterparty optional ≤ 60; account
169:   active and existing at creation; interval integer ≥ 1; cadence enum; start
170:   date valid; end date ≥ start date; bill/subscription amount integer > 0; debt
171:   principalTotal integer > 0; category kind matches direction when set; new
172:   rule cannot use archived category/account.
173: - Settlement: `occurrenceDate` must equal current pointer (`optimistic
174:   concurrency`: if the rule was settled on another screen, reject with a
175:   "already changed" translated error and refresh).
176: - Bill/subscription amount override allowed (integer > 0) — rule's stored amount
177:   is not changed.
178: - Debt: principal integer ≥ 0 ≤ remaining; interest integer ≥ 0; at least one
179:   > 0; if principal = remaining then rule completes after posting.
180: - Settlement date may be earlier than occurrence date (backdated payment) but ≤
181:   today; pointer advances based on occurrence date.
182: - Mark-paid transaction's account always the rule's bound account.
183: - Pausing an overdue rule hides it from due lists until resumed.
184: - Archiving the bound account pauses active rules (spec 03 warning). Rules
185:   remain paused after account unarchive.
186: - Editing `currentDueDate` (re-anchor) is allowed on edit if ≥ today? Allow any
187:   valid date; it defines the next occurrence pointer. Existing transactions
188:   untouched.
189: - Rule with generated history: archive allowed, delete blocked. Rule without
190:   history: delete allowed (even if paused).
191: - Archived rules excluded from due lists, included in index's archived section.
192: - Deleting a generated transaction reverts `currentDueDate` to its
193:   `occurrenceDate` (D17); if the rule had completed because of that payment
194:   (debt remaining became 0), clear `completedAt` and `archived`? Only
195:   `completedAt = null`; restore active (`paused` unchanged) so it is due again.
196: - A rule whose start date is in the future: not due until `currentDueDate ≤
197:   today`; appears as upcoming.
198: - Overdue shows one row (day count positive) not one per missed period.
199: - Calendar switch impossible after onboarding; cadence uses ledger calendar.
200: - Moharram/etc not applicable — only Jalali/Gregorian.
201: - Rapid double-tap Confirm on mark-paid: single mutation (guard with pending
202:   state + occurrenceDate check).
203: - Very large interval (e.g. 365 days) accepted (integer ≥ 1) with date overflow
204:   guarded (if next date beyond supported range, complete rule).
205: 
206: ---
207: 
208: ## Acceptance criteria
209: 
210: - **AC-1** *(unit)* — Rule validation enforces title/counterparty lengths,
211:   enum kinds/directions/cadences, interval integer ≥ 1, active bound account,
212:   amount or principalTotal positive (and null for the other), date ordering,
213:   and category kind/direction/archived rules.
214: - **AC-2** *(unit)* — Cadence arithmetic in both calendars covers daily/weekly/
215:   monthly/yearly with intervals, month-end clamping (Jalali Esfand 29/30, 31st
216:   months, Gregorian Feb 29) using canonical calendar only.
217: - **AC-3** *(unit)* — Due computation yields at most one item per non-paused,
218:   non-completed, non-archived rule; overdue is `currentDueDate < today`; future
219:   start dates are upcoming; paused rules are excluded.
220: - **AC-4** *(unit)* — Marking a payable bill paid creates an `expense` with
221:   bound account, rule category, `recurringId`, `occurrenceDate`, dated
222:   settlement date, and advances `currentDueDate` by one interval; totals and
223:   budget spent include it.
224: - **AC-5** *(unit)* — Marking a receivable bill paid creates an `income` with
225:   the same linkage; income totals include it.
226: - **AC-6** *(unit)* — Debt settlement creates a `debt_payment` with validated
227:   `principal`/`interest` split; principal ≤ remaining; interest entered as
228:   expense (payable) or income (receivable) only; remaining decreases and rule
229:   completes at zero.
230: - **AC-7** *(unit)* — Editing a rule never modifies existing generated
231:   transactions; deleting a generated transaction reverts the rule pointer to
232:   that occurrence (and clears debt completion); deleting a rule with history is
233:   blocked and archiving is allowed.
234: - **AC-8** *(unit)* — Bound account archive pauses affected rules; settlement
235:   cannot change the account; mark-paid rejects when `occurrenceDate` no longer
236:   matches the pointer (stale screen).
237: - **AC-9** *(component)* — Rule form, rule detail, mark-paid sheet, and due list
238:   render translated labels, RTL/LTR, 200% font scale, 320 pt width, light/dark,
239:   with overdue/due/paused/completed states not by colour alone.
240: - **AC-10** *(component)* — Double-tap confirm produces one transaction and one
241:   pointer advance; failed write leaves pointer unchanged and shows error.
242: - **AC-11** *(unit)* — Archived rules are excluded from dues; end-date passage
243:   completes a rule after its last occurrence; future-dated occurrence is not
244:   marked due.
245: 
246: ---
247: 
248: ## Mock fields consumed
249: 
250: Rule fields (all above) + selectors `status`, `nextDueDate`, `debtRemaining`,
251: `overdueDays`. Generated row fields from `Transaction`. Fixtures: overdue bill,
252: due-today subscription, weekly debt payable with partial payments, receivable
253: debt, paused rule, completed rule, archived rule, future-start rule, long
254: Persian titles/counterparty, bill with 31st monthly cadence across Esfand,
255: amounts large enough for rial display, rule with generated history and one
256: without.
257: 
258: ---
259: 
260: ## Edge cases
261: 
262: - Leap-year Esfand (29 vs 30 days) and Gregorian Feb 29 monthly/yearly cadence.
263: - Rule created on the last day of month with day 31 → next due clamped.
264: - End date equal to an occurrence date: that occurrence is valid and due; the
265:   next one completes the rule.
266: - Settling on a date earlier than occurrence date; settling overdue occurrence
267:   only once.
268: - Bill amount edited at settlement but rule amount unchanged; next occurrence
269:   prefills original rule amount.
270: - Debt overpayment attempt (principal > remaining) rejected; principal 0 with
271:   interest > 0 allowed (interest-only payment); both zero rejected.
272: - Receivable debt with interest (income) and payable debt with zero interest.
273: - Deleting a receivable income generated by a receivable bill → rule due again.
274: - Archived category on rule: settlement keeps archived category marker, allowed.
275: - Rule account archived while detail screen open → mark-paid fails with
276:   translated error and refresh.
277: - Timezone at midnight: "today" from device local date; due computed on
278:   ledger-calendar day strings.
279: 
280: ---
281: 
282: ## Security notes
283: 
284: - `03-DATA-AT-REST.md`, `05-INPUT-AND-VALIDATION.md` (int parsing, date
285:   validation), `08-PRIVACY-AND-LOGGING.md` (counterparty names are personal
286:   data; do not log).
287: 
288: ## Test mapping
289: 
290: - validators + cadence arithmetic + pointer advance: AC-1, AC-2, AC-11 (unit).
291: - selectors: AC-3, AC-8 (unit).
292: - repository settlement/delete/archive: AC-4, AC-5, AC-6, AC-7, AC-8, AC-10
293:   (unit).
294: - screens/forms/sheets: AC-9, AC-10 (component).
295: 
296: ---
297: 
298: ## Tasks
299: 
300: - [ ] Rule types/validators and cadence date helpers in `src/lib/finance`.
301: - [ ] Settlement logic + repository methods + due/remaining selectors.
302: - [ ] Screens: index, form, detail, mark-paid sheet.
303: - [ ] Expenses/Incomes tab rule sections + shared due list.
304: - [ ] Account-archive pause stays consistent with rule status.
305: - [ ] Translation keys; fixtures; tests per mapping.
306: 
307: ## References
308: 
309: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
310:   (D09, D16, D18, D21, D24, D32, D39g), `specs/03`, `specs/04`,
311:   `specs/07-BUDGETS.md`, `specs/08-DASHBOARD.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\05-JOBS-AND-INCOME.md"
}
```

Read file D:\_Development\hesabak\docs\specs\05-JOBS-AND-INCOME.md, lines 1-295
1: # Spec 05 — Jobs and Income
2: 
3: Jobs are the only source of salary (D19/D20). Branch: `feature/jobs`. Depends on
4: transactions (04).
5: 
6: ---
7: 
8: ## Scope
9: 
10: ### In scope
11: 
12: - Job kinds: **hourly**, **weekly**, **monthly**, **project**.
13: - Multiple concurrent jobs (active + inactive/completed lists).
14: - Job fields: title, employer (optional), kind, rate, destination account,
15:   default income category (optional), start date, optional end date, payday
16:   (weekly: weekday; monthly: day of month 1–31; hourly/project: none).
17: - **Auto salary** for weekly/monthly active jobs:
18:   - materialized lazily when the ledger loads/refreshes and on job creation;
19:   - one income per `(jobId, periodKey)`; `periodKey` = canonical period start
20:     of the period containing the payday;
21:   - dated on the payday (payday clamped to month end for short months);
22:   - amount = current job rate at materialization time (gross, no tax);
23:   - idempotent across repeated loads/restarts; `job.postedPeriodKeys` remembers
24:     posted periods even after the transaction is deleted.
25: - **Upcoming salary hint** for weekly/monthly jobs whose next payday is in the
26:   future: non-counting informational row (amount = current rate, date), never in
27:   totals.
28: - **Hourly job**: "Log hours" creates a `HourLog` + an income transaction
29:   (`amount = Math.round(hours × rate)`, date ≤ today, hours ≤ 24, up to two
30:   decimals, optional note). Editing/deleting the income or log keeps both in
31:   sync.
32: - **Project job**: "Post payment" creates an income (amount 1..remaining total,
33:   default remaining, date ≤ today); multiple postings allowed; "Mark complete"
34:   sets completed; fully paid auto-completes; no auto-post.
35: - Jobs list with active/inactive sections; job detail with postings history
36:   (income transactions linked to job), rate editing (affects future postings
37:   only), pause/activate, mark complete (project), delete only when no postings.
38: - Rate change has no retroactive effect and no rate-history table.
39: 
40: ### Out of scope
41: 
42: - Tax, insurance, deductions, net vs gross modeling.
43: - Overtime rules, shift scheduling, timers for hours (manual entry only).
44: - Multiple currencies, bonuses, commissions, payslips.
45: - Employer directory, employment contracts, file attachments.
46: - Auto-posting hourly hours (requires user's hour log).
47: - Editing the payday retroactively to create missed postings before
48:   `startDate` (start date bounds coverage).
49: 
50: ---
51: 
52: ## User stories
53: 
54: - As a salaried employee, I want my monthly salary added automatically on payday
55:   once and exactly once.
56: - As a freelancer with weekly income, I want the same automatic posting each
57:   week and see the next payday beforehand.
58: - As an hourly worker, I want to log hours and have income computed at my rate.
59: - As a project worker, I want to record partial payments until the project is
60:   fully paid.
61: - As someone with two jobs, I want both managed separately.
62: 
63: ---
64: 
65: ## Data touched
66: 
67: `Job` (discriminated by `kind`), `HourLog`, `IncomeTransaction` fields `jobId`,
68: `periodKey`, `hourLogId`. Inputs:
69: 
70: ```ts
71: type JobInput = {
72:   title: string; employer: string | null;
73:   kind: JobKind; rate: number;
74:   accountId: string; categoryId: string | null;
75:   startDate: DateString; endDate?: DateString | null;
76:   payday: number | null;         // weekly 1..7 (ISO weekday), monthly 1..31
77: };
78: 
79: type HourLogInput = { date: DateString; hours: number; note: string | null };
80: type ProjectPostingInput = { amount: number; date: DateString; note: string | null };
81: ```
82: 
83: Selectors/hooks compute: next payday, upcoming hint, materialization plan
84: (`materializeSalaries(data, today)` pure function returning new data), job
85: posting history (income where `jobId` matches), project remaining.
86: 
87: ---
88: 
89: ## Salary materialization algorithm (pure, unit-tested)
90: 
91: Input: `LedgerData`, `today` (in ledger calendar), `settings`.
92: 
93: For each job with `kind` in `{weekly, monthly}`, `active = true`,
94: `completedAt = null`, and (no `endDate` or `period.start ≤ endDate`):
95: 
96: 1. Determine payday date for a period:
97:    - weekly: the ISO weekday `payday` inside the canonical week of that period;
98:    - monthly: day `min(payday, daysInMonth)` of that canonical month.
99: 2. Walk canonical periods from the period containing `startDate` through the
100:    period containing `today`:
101:    - skip periods whose payday is after `today`;
102:    - skip if `periodKey` is already in `postedPeriodKeys` or an income with
103:      `(jobId, periodKey)` exists;
104:    - else add `periodKey` to `postedPeriodKeys` and create an income dated the
105:      payday with amount = job.rate, account = job.accountId, category =
106:      job.categoryId, `jobId`, `periodKey`.
107:    - If the bound account is archived, an active job is set inactive when the
108:      account is archived (warning in accounts per spec 03) and does not post.
109:      Archived categories fall back to `categoryId: null` as described above.
110: 3. Cap work: periods between `startDate` and today; no future period.
111: 4. If `endDate` passed, job no longer posts for periods after it; mark naturally
112:    paused? keep `active` until user stops or auto-set inactive with
113:    `endDate < period start` check.
114: 5. Materialization is idempotent: running twice yields the same data.
115: 
116: Hourly: no materialization. Project: no materialization.
117: 
118: ---
119: 
120: ## Screens
121: 
122: - **Incomes tab** (spec 04 list plus): salary/upcoming hints section and a
123:   "Jobs" entry card linking to `/jobs`.
124: - **Jobs list** (`/jobs`): active jobs (title, kind, rate formatted, account,
125:   next payday/upcoming hint for weekly/monthly, project paid/total progress),
126:   inactive/completed section; Add job button.
127: - **Job form** (`/jobs/new`, edit from detail): title, employer, kind segmented
128:   control (Hourly/Weekly/Monthly/Project), rate field with unit suffix
129:   (`per hour`, `per week`, `per month`, `total`), payday fields conditional on
130:   kind (weekly weekday picker; monthly day 1–31 number/picker), account picker,
131:   category picker (income, optional), start date (default today, ≤ today?
132:   start date may be today or past, not future; edit allows existing),
133:   optional end date.
134: - **Job detail** (`/jobs/[id]`): summary (rate, schedule, account, category),
135:   actions depending on kind: Log hours (hourly), Post payment + Mark complete
136:   (project), Pause/Activate, Edit, Delete if no postings. Postings list (income
137:   linked to job, date desc) with link to transaction.
138: - **Log hours form** (`/hours/new?jobId`): date (≤ today, default today), hours
139:   (numeric, Persian digits allowed, 0 < h ≤ 24, 2 decimals), note, computed
140:   preview amount (rounded) in display currency; save creates both records.
141: - **Project posting form**: amount, date (≤ today, default today), note.
142: 
143: ---
144: 
145: ## Rules and edge cases
146: 
147: - Rate: integer Toman > 0; editing rate leaves existing transactions unchanged;
148:   next materialization uses new rate only for unposted periods.
149: - Weekly payday stored ISO weekday `1..7`; labels localized (Saturday…Friday in
150:   fa, Monday…Sunday in en) independent of week start. A weekly job starting on
151:   a date within a period whose payday is already past → that period's payday is
152:   after startDate? If payday is before startDate within the period, do not post
153:   for that period (payday must be ≥ startDate). Add check: skip period if
154:   payday < startDate.
155: - Monthly: startDate day 20 with payday 5 → period's payday (5th) is before
156:   startDate → first posting next period. Start date defaults today; user can
157:   backdate start date.
158: - Payday 31 in 30-day month/feb → clamped to last day; `periodKey` still that
159:   month.
160: - Hourly: multiple logs same day allowed; each produces separate income; hours
161:   rounding `Math.round`; 0 hours rejected; > 24 rejected; negative rejected;
162:   note optional.
163: - Editing hourly income amount does not change `HourLog.hours×rate` retroactively
164:   — income edit updates transaction only; log keeps its hours. Deleting either
165:   removes both (link consistency). Displaying an inconsistency warning is out of
166:   scope.
167: - Project: posting amount cannot exceed remaining; posting equal to remaining
168:   completes job (`completedAt` set, `active:false`); posting after complete
169:   blocked; user can complete early; cannot uncomplete? Allow reactivate? Keep
170:   simple: Mark complete sets `completedAt`; re-activate clears it while
171:   remaining > 0.
172: - Deleting job with no postings allowed; with postings blocked (deactivate
173:   instead).
174: - Archived destination account deactivates the job auto-posting (job set
175:   `active: false` when the account is archived, listed in the archive warning).
176: - If the job's category is archived after selection, subsequent postings use
177:   `categoryId: null` (uncategorized) and the job detail shows an archived
178:   category warning; existing postings keep their category.
179: - Upcoming hints are shown only for active jobs with a non-archived bound
180:   account.
181: - Upcoming hint: calculated next payday strictly > today for active job; not
182:   included in selectors for totals/budgets; localized date.
183: - Onboarding default ledger has no jobs.
184: - Editing job start date later after postings exist: does not delete existing
185:   postings; future coverage starts from new start date, `postedPeriodKeys`
186:   prevents duplicates.
187: - Account pickers show active accounts only; archived job accounts show marker
188:   in history.
189: 
190: ---
191: 
192: ## Acceptance criteria
193: 
194: - **AC-1** *(unit)* — Job validation: title 1–60, rate integer > 0, kind enum,
195:   payday required for weekly (1..7) and monthly (1..31) and null otherwise,
196:   valid account/category, start date not in future for creation, end date ≥
197:   start date.
198: - **AC-2** *(unit)* — Materialization posts exactly one weekly/monthly salary
199:   per `(jobId, periodKey)` dated on payday with `amount = rate`, and running it
200:   repeatedly or restarting changes nothing.
201: - **AC-3** *(unit)* — Payday beyond month length clamps to last day; periods
202:   whose payday is before `startDate` or after `today` are skipped; periods after
203:   `endDate` are skipped.
204: - **AC-4** *(unit)* — Deleting an auto-posted salary removes the transaction,
205:   keeps `periodKey` in `postedPeriodKeys`, and later loads do not recreate it.
206: - **AC-5** *(unit/component)* — Rate change affects only future unposted
207:   salaries; existing transactions keep their amount; no rate-history stored.
208: - **AC-6** *(unit/component)* — Hourly log validates 0 < hours ≤ 24 with at
209:   most 2 decimals, computes `Math.round(hours × rate)`, creates linked
210:   `HourLog` + income; deleting either keeps both in sync; income requires date
211:   ≤ today.
212: - **AC-7** *(unit/component)* — Project postings allow partial amounts up to
213:   remaining, auto-complete when fully paid; posting when completed blocked;
214:   marking complete/reopening works per rules.
215: - **AC-8** *(unit/component)* — Upcoming salary hint shows next payday and
216:   current rate for active weekly/monthly jobs and never alters income totals.
217: - **AC-9** *(unit/component)* — Job with postings cannot be deleted but can be
218:   deactivated; job without postings can be deleted; multiple concurrent jobs
219:   each materialize independently; archiving the bound account deactivates the
220:   job; archived job category posts as uncategorized with a warning.
221: - **AC-10** *(component)* — Jobs list/detail/forms render translated light/dark
222:   RTL/LTR layouts at 200% font scale and 320 pt width with ≥ 44 pt targets.
223: - **AC-11** *(e2e — authored with other flows)* — `.maestro/post-salary.yaml`
224:   creates a monthly job, materializes/records payday salary (or simulates date
225:   via fixture), and sees income totals update on dashboard. Run on dev build.
226: 
227: ---
228: 
229: ## Mock fields consumed
230: 
231: Job: `id`, `title`, `employer`, `kind`, `rate`, `payday`, `accountId`,
232: `categoryId`, `startDate`, `endDate`, `active`, `completedAt`,
233: `postedPeriodKeys`. HourLog: `id`, `jobId`, `date`, `hours`, `note`,
234: `incomeTransactionId`. Derived: next payday, project remaining, posting history.
235: Fixtures: one of each kind, active/inactive/completed, 31-payday job, hourly
236: with logs, project partial, long Persian titles, far past start date (large
237: materialization plan capped by test), zero-posting job.
238: 
239: ---
240: 
241: ## Edge cases
242: 
243: - Weekly job started mid-week before payday vs after payday in same week.
244: - Monthly start on 31st with payday 1; payday 29/30/31 in Esfand (leap vs
245:   non-leap) and Gregorian February.
246: - Job created with old startDate (intentional backdating): materialize all
247:   covered periods once; each period bounded; performance guard on huge ranges
248:   (document/test with reasonable range).
249: - Edit payday on an existing job: affects only unposted periods; already posted
250:   periodKeys remain.
251: - Delete job blocked with clear message when postings exist.
252: - Hourly duplicate income dates, 0.5 hours, 2.5 rounding half up, hours "۲۴"
253:   Persian digits, 24.01 rejected, 3 decimals rejected.
254: - Project posting exact remaining, over remaining, zero, negative; multiple
255:   postings same day.
256: - Timezone/day boundary: today derived from device local date; materialization
257:   compares ledger-calendar day strings.
258: - Archived account/category referenced by job.
259: - Interrupted write: materialization + transaction creation atomic in one
260:   `LedgerData` write.
261: 
262: ---
263: 
264: ## Security notes
265: 
266: - `03-DATA-AT-REST.md`, `05-INPUT-AND-VALIDATION.md`,
267:   `08-PRIVACY-AND-LOGGING.md` (salary/employer data is personal; do not log).
268: - No background scheduling, no notifications, no clock tampering protection
269:   beyond device date.
270: 
271: ## Test mapping
272: 
273: - validators: AC-1, AC-6, AC-7 (unit).
274: - materialization pure function with fake `today`: AC-2, AC-3, AC-4, AC-5,
275:   AC-8 (unit), including idempotency and deletion memory.
276: - repository integration with fixtures: AC-2, AC-9 (unit).
277: - screens/forms: AC-5, AC-6, AC-7, AC-8, AC-9, AC-10 (component).
278: - Maestro: AC-11.
279: 
280: ---
281: 
282: ## Tasks
283: 
284: - [ ] Job/Salary materialization pure module + tests (calendar aware).
285: - [ ] Job inputs/validators, HourLog and project posting logic.
286: - [ ] Repository methods `saveJob`, `setJobActive`, `completeProject`,
287:       `postProjectPayment`, `logHours`, job delete guard, materialize on load.
288: - [ ] Jobs screens/routes (list, form, detail) + hour log/project posting forms.
289: - [ ] Incomes tab jobs entry + upcoming hint rows.
290: - [ ] Translation keys; fixtures; tests per mapping; Maestro salary flow.
291: 
292: ## References
293: 
294: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
295:   (D19, D20, D36, D39f), `specs/04-TRANSACTIONS.md`, `specs/08-DASHBOARD.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\03-ACCOUNTS-AND-CATEGORIES.md"
}
```

Read file D:\_Development\hesabak\docs\specs\03-ACCOUNTS-AND-CATEGORIES.md, lines 1-232
1: # Spec 03 — Accounts and Categories
2: 
3: Account lifecycle and category management. Branch: `feature/finance-core`
4: (data layer + these screens). Depends on `DATA_MODEL.md` invariants.
5: 
6: ---
7: 
8: ## Scope
9: 
10: ### In scope
11: 
12: **Accounts**
13: 
14: - List active and archived accounts (Settings → Accounts).
15: - Add account: name, type (`cash | bank | card`), opening balance (required
16:   integer Toman, may be zero or negative).
17: - Account detail: balance, opening balance, transaction history (all types,
18:   date desc), actions: rename/change type, edit opening balance (only while the
19:   account has zero transactions), add adjustment, archive, delete (only while
20:   zero transactions), unarchive.
21: - Archived section: archived accounts with badge, history still viewable, can
22:   be unarchived.
23: - Bound recurring rules and jobs: when archiving an account that has active
24:   rules (`paused = false`, `completedAt = null`) or active jobs
25:   (`active = true`), warn and pause those rules / jobs automatically; list all
26:   affected items in the confirmation.
27: - Negative balance shown distinctly: signed numeric label, translated "negative
28:   balance" marker, and a non-colour cue (icon/prefix), not colour alone.
29: 
30: **Categories**
31: 
32: - Lists for expense and income separately (segment control).
33: - Seeded categories shown translated via `nameKey`; custom categories show
34:   typed `name` as entered.
35: - Add custom category: kind (current segment), name, icon and color from a
36:   small preset palette.
37: - Edit custom category name/icon/color; seeded categories not editable.
38: - Archive category with confirmation explaining history is kept, it disappears
39:   from pickers, existing budgets/rules keep working with an "archived" marker,
40:   and new budgets cannot target it. Unarchive restores it to pickers.
41: - No delete for any category.
42: 
43: ### Out of scope
44: 
45: - Account transfers (spec 04), transaction CRUD (04), budgets (07), export (11).
46: - Deleting categories, merging categories, reordering categories.
47: - Savings accounts, credit limits, statements, bank sync, IBAN/card numbers.
48: - Category icons shipped as image files (use a bundled icon set / symbol map
49:   already in the app; exact icon assets decided at implementation without new
50:   CDN/font dependencies).
51: 
52: ---
53: 
54: ## User stories
55: 
56: - As a user with cash and a bank card, I want separate accounts with my real
57:   starting balances so each balance is meaningful.
58: - As a user whose bank account went negative, I want to see the negative
59:   balance clearly, not have it blocked.
60: - As a user, I want an old account hidden from pickers without losing its
61:   history.
62: - As a Persian or English speaker, I want built-in categories to follow my
63:   language, and my own categories to keep exactly the words I typed.
64: 
65: ---
66: 
67: ## Data touched
68: 
69: ```ts
70: type AccountInput = { name: string; type: AccountType; openingBalance: number };
71: type CategoryInput = {
72:   kind: CategoryKind;
73:   name: string;
74:   nameKey?: never;            // custom only
75:   color: string;
76:   icon: string;
77: };
78: ```
79: 
80: Repository methods: `saveAccount`, `archiveAccount`, `deleteAccount`,
81: `updateOpeningBalance`, `saveCategory`, `archiveCategory` (see `DATA_MODEL.md`).
82: 
83: Derived values consumed: account balance, total balance (active only),
84: transaction count per account, active bound rules per account, usage counts for
85: categories (historical transactions, active budgets/rules).
86: 
87: ---
88: 
89: ## Screens
90: 
91: - **Accounts list** (`/accounts`): active section (name, type icon/label,
92:   formatted balance; negative distinct), archived section collapsed/expanded;
93:   "Add account" button. Empty active state impossible after onboarding (last
94:   active cannot be archived/deleted) but render an error-safe empty state if
95:   data is corrupt.
96: - **Account detail** (`/accounts/[id]`): header with balance and type; opening
97:   balance row with lock hint once transactions exist; history list grouped by
98:   date (uses transaction row component from spec 04); action row (Adjustment,
99:   Edit, Archive/Unarchive, Delete when eligible).
100: - **Add/Edit account form**: name field, type segmented control, opening balance
101:   numeric field with Toman label, inline validation, save button. Opening
102:   balance field hidden/disabled on edit if account has transactions, with
103:   explanatory text.
104: - **Categories screen** (`/categories`): segment Expense/Income; list rows with
105:   icon, colour swatch, translated or literal name, archived marker; actions
106:   edit (custom only) / archive-toggle; Add button. Archived rows stay visible
107:   in a separate archived subsection.
108: - **Add/Edit category form**: name, icon grid preset, color preset grid; save.
109:   Validation 1–40 chars.
110: 
111: ---
112: 
113: ## Rules and edge cases
114: 
115: - Opening balance: integer safe number, may be negative or zero, required at
116:   creation; editable only right after creation / while zero transactions (all
117:   types count, including transfer legs and adjustments).
118: - Last active account cannot be archived or deleted; translated error.
119: - Account with ≥ 1 transaction: archive only; no delete; no opening-balance
120:   edit once a transaction exists (use adjustment).
121: - Deleting an empty account removes it; never possible for the last active.
122: - Archiving an account with active bound rules: confirmation lists the rules;
123:   on confirm, archive the account and set `paused: true` on those rules. The
124:   rules do not auto-resume on unarchive (user resumes manually).
125: - Unarchiving makes the account selectable again; archived history remains.
126: - Archived accounts are excluded from total balance and from all pickers for
127:   new transactions, transfers, rules, jobs, budgets.
128: - Account rename 1–60 chars; type can change only between cash/bank/card
129:   without affecting history.
130: - Category name trimmed 1–40, no uniqueness requirement hard-blocking (warn on
131:   duplicate? keep simple: duplicate allowed but allowed; not an error).
132: - Seeded categories use `nameKey` (translated dynamically); custom never
133:   translated even if it looks like a seeded name.
134: - Archived categories: hidden from pickers; editing an existing transaction
135:   that references one keeps the archived value selectable/displayed with marker,
136:   but cannot be chosen for a new transaction/budget/rule/job.
137: - Category archive doesn't modify historical transactions, existing budgets,
138:   rules, or jobs; those display the archived marker.
139: - Unarchive returns category to pickers and new budget selection.
140: 
141: ---
142: 
143: ## Acceptance criteria
144: 
145: - **AC-1** *(unit)* — Creating an account validates name (1–60), type enum, and
146:   opening balance (required safe integer, negative allowed); invalid input
147:   returns typed errors and creates nothing.
148: - **AC-2** *(unit)* — Account balance selector equals opening balance plus
149:   inflows minus outflows across all transaction types; total balance sums only
150:   active accounts.
151: - **AC-3** *(component)* — Account list renders active and archived sections,
152:   shows negative balances distinctly with a non-colour cue, and archived
153:   accounts are absent from new-transaction pickers.
154: - **AC-4** *(unit/component)* — Opening balance is editable only while the
155:   account has zero transactions; once a transaction exists the control is
156:   disabled with explanation.
157: - **AC-5** *(unit/component)* — Deleting an account is allowed only when it has
158:   no transactions and is not the last active account; archiving the last active
159:   account is blocked with a translated error.
160: - **AC-6** *(unit/component)* — Archiving an account with active bound rules or
161:   active jobs shows the affected items, archives the account, pauses those
162:   rules, and sets those jobs inactive; unarchiving resumes neither.
163: - **AC-7** *(component)* — Categories screen separates expense and income lists,
164:   translates seeded names live on language switch, and shows custom names
165:   verbatim.
166: - **AC-8** *(unit/component)* — Custom category validates 1–40 chars and stores
167:   `name` with `nameKey: null`; seeded categories show `nameKey` and are not
168:   editable.
169: - **AC-9** *(unit/component)* — Archiving a category hides it from new pickers,
170:   keeps it on historical transactions and existing budgets/rules with an
171:   archived marker, and blocks creating a new budget for it; unarchive reverses
172:   picker visibility.
173: - **AC-10** *(component)* — All strings translated (fa/en), RTL/LTR layouts, 200%
174:   font scale, and 320 pt width pass without clipping; touch targets ≥ 44 pt.
175: 
176: ---
177: 
178: ## Mock fields consumed
179: 
180: Account rows: `id`, `name`, `type`, `openingBalance`, `archived`, `sortOrder`,
181: computed `balance`, computed `transactionCount`. Category rows: `id`, `kind`,
182: `nameKey`, `name`, `color`, `icon`, `archived`, computed usage counts. Fixtures:
183: accounts (positive/negative/zero/archived), categories (seeded + custom +
184: archived), long Persian/Arabic names, big balances.
185: 
186: ---
187: 
188: ## Edge cases
189: 
190: - Persian/Latin digits and negative sign in opening balance input; empty input
191:   rejected; whitespace trimmed.
192: - Zero balance and negative opening balance displays.
193: - Renaming an account to a very long Persian name (wrap, ellipsis in lists).
194: - Double-tap save (guard pending).
195: - Archive confirm dismissed → nothing changes.
196: - Account with only a transfer leg counts as "has transactions".
197: - Custom category with same text as seeded one (allowed; separate ids).
198: - Archived category used by a budget edited later: picker shows marker; budget
199:   can keep it but cannot switch to another archived one.
200: - Failed write rolls back UI and shows translated error.
201: 
202: ---
203: 
204: ## Security notes
205: 
206: - `03-DATA-AT-REST.md` (financial data in AsyncStorage accepted risk; no
207:   sensitive identifiers like IBAN/card numbers), `05-INPUT-AND-VALIDATION.md`
208:   (numeric/string validation), `08-PRIVACY-AND-LOGGING.md` (never log balances
209:   or names).
210: 
211: ## Test mapping
212: 
213: - validators + repository mutations: AC-1, AC-4, AC-5, AC-6, AC-8, AC-9 (unit).
214: - selectors: AC-2 (unit).
215: - accounts screens + forms: AC-3, AC-4, AC-5, AC-6, AC-10 (component).
216: - categories screens: AC-7, AC-8, AC-9, AC-10 (component).
217: 
218: ---
219: 
220: ## Tasks
221: 
222: - [ ] Account/category types and validators in `src/lib/finance`.
223: - [ ] Repository mutations + invariants + selectors.
224: - [ ] Accounts screens/routes + forms + archive warning dialog.
225: - [ ] Categories screen/route + custom form + archive/unarchive.
226: - [ ] Translation keys; fixtures; tests per mapping.
227: 
228: ## References
229: 
230: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`GLOSSARY.md`](../GLOSSARY.md),
231:   [`DECISIONS.md`](../DECISIONS.md) (D07, D14, D15, D25, D32, D34, D38, D39a,
232:   D39b), `specs/04-TRANSACTIONS.md`.

---

## Assistant

_Thinking:_

We have enough product context. While subagents research, I can check git state/current branches and README/docs index, and maybe the auth-shell current look, plus what @expo/ui components exist in installed version. Also check existing expo-ui scripts list-components to know available universal components at this version. And check package's actual components to avoid planning something unavailable. Also check Vazirmatn font not present; assets. Maybe check `@expo/ui` package exports for universal. Let's run node script? Read-only. Use shell: node -e reading require('@expo/ui/package.json'). Also check gluestack usage: docs aim to use @expo/ui for sheets/pickers/toggles. Potential architecture decision: how to layer styling: NativeWind + gluestack-ui primitives vs @expo/ui native controls. A design plan should resolve the design-system strategy. Note gluestack v5 uses @gluestack-ui/core + NativeWind. There's also react-aria installed (maybe from starter). Let's inspect components/ui and package details.

**Tool: shell**

**Input:**
```json
{
  "command": "node -e \"const p=require('./node_modules/@expo/ui/package.json'); console.log(p.version); console.log(Object.keys(p.exports||{}).join('\\n'))\""
}
```

58.2.0
.
./swift-ui
./swift-ui/modifiers
./jetpack-compose
./jetpack-compose/modifiers
./community/datetime-picker
./community/bottom-sheet
./community/segmented-control
./community/picker
./community/slider
./community/masked-view
./community/menu
./community/pager-view
./babel-plugin
./package.json


**Tool: shell**

**Input:**
```json
{
  "command": "Get-ChildItem -Recurse -Depth 2 node_modules/@expo/ui/build | Where-Object { $_.PSIsContainer } | Select-Object -ExpandProperty FullName | ForEach-Object { $_.Replace((Get-Location).Path + '\\node_modules\\@expo\\ui\\build\\','') } | Select-Object -First 80"
}
```

community
jetpack-compose
keyboard
recycling
State
swift-ui
ts-declarations
universal
utils
web
community\bottom-sheet
community\datetime-picker
community\masked-view
community\menu
community\pager-view
community\picker
community\segmented-control
community\slider
community\segmented-control\vendor
jetpack-compose\AlertDialog
jetpack-compose\AnimatedVisibility
jetpack-compose\BackHandler
jetpack-compose\Badge
jetpack-compose\BadgedBox
jetpack-compose\BasicAlertDialog
jetpack-compose\Box
jetpack-compose\Button
jetpack-compose\Card
jetpack-compose\Carousel
jetpack-compose\Checkbox
jetpack-compose\Chip
jetpack-compose\Column
jetpack-compose\CompositionLocalProvider
jetpack-compose\DatePicker
jetpack-compose\Divider
jetpack-compose\DockedSearchBar
jetpack-compose\DropdownMenu
jetpack-compose\ExposedDropdownMenuBox
jetpack-compose\FloatingActionButton
jetpack-compose\FlowRow
jetpack-compose\HorizontalFloatingToolbar
jetpack-compose\HorizontalPager
jetpack-compose\Host
jetpack-compose\Icon
jetpack-compose\IconButton
jetpack-compose\Image
jetpack-compose\LazyColumn
jetpack-compose\LazyItems
jetpack-compose\LazyRow
jetpack-compose\ListItem
jetpack-compose\LoadingIndicator
jetpack-compose\ModalBottomSheet
jetpack-compose\modifiers
jetpack-compose\MultiChoiceSegmentedButtonRow
jetpack-compose\NavigationBar
jetpack-compose\Progress
jetpack-compose\PullToRefreshBox
jetpack-compose\RadioButton
jetpack-compose\RangeSlider
jetpack-compose\RNHostView
jetpack-compose\Row
jetpack-compose\SearchBar
jetpack-compose\SegmentedButton
jetpack-compose\Shape
jetpack-compose\SingleChoiceSegmentedButtonRow
jetpack-compose\Slider
jetpack-compose\Snackbar
jetpack-compose\Spacer
jetpack-compose\SplitButtonLayout
jetpack-compose\Surface
jetpack-compose\Switch
jetpack-compose\SyncSwitch
jetpack-compose\Text
jetpack-compose\TextField
jetpack-compose\ToggleButton
jetpack-compose\Tooltip
jetpack-compose\TopAppBar
swift-ui\AccessoryWidgetBackground
swift-ui\Alert
swift-ui\ArrangementView


**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\features\\auth\\components\\auth-shell.tsx"
}
```

Read file D:\_Development\hesabak\src\features\auth\components\auth-shell.tsx, lines 1-54
1: import type { ReactNode } from 'react';
2: import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
3: import { SafeAreaView } from 'react-native-safe-area-context';
4: 
5: import { Card } from '@/components/ui/card';
6: import { Text } from '@/components/ui/text';
7: import { useT } from '@/lib/i18n';
8: 
9: type AuthShellProps = {
10:   title: string;
11:   subtitle: string;
12:   children: ReactNode;
13:   footer?: ReactNode;
14: };
15: 
16: export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
17:   const t = useT();
18: 
19:   return (
20:     <SafeAreaView className="flex-1 bg-background">
21:       <KeyboardAvoidingView
22:         className="flex-1"
23:         behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
24:         <ScrollView
25:           contentContainerClassName="flex-grow justify-center p-5"
26:           keyboardShouldPersistTaps="handled">
27:           <View className="w-full max-w-md self-center gap-6">
28:             <View className="items-center gap-1">
29:               <Text size="3xl" bold className="text-foreground">
30:                 {t('common.appName')}
31:               </Text>
32:               <Text size="sm" className="text-center text-muted-foreground">
33:                 {subtitle}
34:               </Text>
35:             </View>
36: 
37:             <Card className="gap-5 p-5">
38:               <Text
39:                 size="xl"
40:                 bold
41:                 className="text-foreground"
42:                 accessibilityRole="header">
43:                 {title}
44:               </Text>
45:               {children}
46:             </Card>
47: 
48:             {footer}
49:           </View>
50:         </ScrollView>
51:       </KeyboardAvoidingView>
52:     </SafeAreaView>
53:   );
54: }

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\components\\ui\\button\\index.tsx"
}
```

Read file D:\_Development\hesabak\src\components\ui\button\index.tsx, lines 1-255
1: 'use client';
2: import { createButton } from '@gluestack-ui/core/button/creator';
3: import { UIIcon } from '@gluestack-ui/core/icon/creator';
4: import {
5:   tva,
6:   useStyleContext,
7:   withStyleContext,
8:   type VariantProps,
9: } from '@gluestack-ui/utils/nativewind-utils';
10: import { styled } from 'nativewind';
11: import React from 'react';
12: import { ActivityIndicator, Pressable, Text, View } from 'react-native';
13: const SCOPE = 'BUTTON';
14: const Root = withStyleContext(Pressable, SCOPE);
15: const StyledUIIcon = styled(UIIcon, {
16:   className: "style",
17: });
18: const UIButton = createButton({
19:   Root: Root,
20:   Text,
21:   Group: View,
22:   Spinner: ActivityIndicator,
23:   Icon: StyledUIIcon,
24: });
25: const buttonStyle = tva({
26:   base: 'rounded-md flex-row items-center justify-center data-[focus-visible=true]:web:outline-none data-[focus-visible=true]:web:ring-2 data-[disabled=true]:opacity-40 gap-2 h-fit',
27:   variants: {
28:     variant: {
29:       default:
30:         'bg-primary data-[hover=true]:bg-primary/90 data-[active=true]:bg-primary/90',
31:       destructive:
32:         'bg-destructive data-[hover=true]:bg-destructive/90 data-[active=true]:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
33:       outline:
34:         'border border-border bg-background shadow-xs data-[hover=true]:bg-accent data-[active=true]:bg-accent dark:bg-input/[0.045] dark:border-border/90 dark:data-[hover=true]:bg-input/[0.075] dark:data-[active=true]:bg-input/[0.075]',
35:       secondary:
36:         'bg-secondary text-secondary-foreground data-[hover=true]:bg-secondary/80 data-[active=true]:bg-secondary/80',
37:       ghost: 'data-[hover=true]:bg-accent data-[active=true]:bg-accent dark:data-[hover=true]:bg-accent/50 dark:data-[active=true]:bg-accent/50',
38:       link: 'text-primary underline-offset-4 data-[hover=true]:underline data-[active=true]:underline',
39:     },
40:     size: {
41:       default: 'px-4 py-2',
42:       sm: 'min-h-8 rounded-md px-3 text-xs',
43:       lg: 'min-h-10 rounded-md px-8',
44:       icon: 'min-h-9 min-w-9',
45:     },
46:   },
47: });
48: const buttonTextStyle = tva({
49:   base: 'web:select-none font-sans',
50:   parentVariants: {
51:     variant: {
52:       default: 'text-primary-foreground',
53:       destructive: 'text-white',
54:       outline: 'text-foreground data-[hover=true]:text-accent-foreground data-[active=true]:text-accent-foreground',
55:       secondary: 'text-secondary-foreground',
56:       ghost: 'text-foreground ',
57:       link: 'text-primary data-[hover=true]:underline data-[active=true]:underline',
58:     },
59:     size: {
60:       default: 'text-sm',
61:       sm: 'text-xs',
62:       lg: 'text-sm',
63:       icon: 'text-sm',
64:     },
65:   },
66: });
67: 
68: const buttonSpinnerStyle = tva({
69:   base: '',
70:   parentVariants: {
71:     size: {
72:       default: 'h-4 w-4',
73:       sm: 'h-3 w-3',
74:       lg: 'h-5 w-5',
75:       icon: 'h-4 w-4',
76:     },
77:   },
78: });
79: 
80: const buttonIconStyle = tva({
81:   base: 'fill-none pointer-events-none shrink-0',
82:   parentVariants: {
83:     variant: {
84:       default: 'text-primary-foreground',
85:       destructive: 'text-white',
86:       outline:
87:         'text-foreground data-[hover=true]:text-accent-foreground data-[active=true]:text-accent-foreground',
88:       secondary: 'text-secondary-foreground',
89:       ghost:
90:         'text-foreground data-[hover=true]:text-accent-foreground data-[active=true]:text-accent-foreground',
91:       link: 'text-primary',
92:     },
93:     size: {
94:       default: 'h-4 w-4',
95:       sm: 'h-3 w-3',
96:       lg: 'h-5 w-5',
97:       icon: 'h-4 w-4',
98:     },
99:   },
100: });
101: const buttonGroupStyle = tva({
102:   base: '',
103:   variants: {
104:     space: {
105:       'xs': 'gap-1',
106:       'sm': 'gap-2',
107:       'md': 'gap-3',
108:       'lg': 'gap-4',
109:       'xl': 'gap-5',
110:       '2xl': 'gap-6',
111:       '3xl': 'gap-7',
112:       '4xl': 'gap-8',
113:     },
114:     isAttached: {
115:       true: 'gap-0',
116:     },
117:     flexDirection: {
118:       'row': 'flex-row',
119:       'column': 'flex-col',
120:       'row-reverse': 'flex-row-reverse',
121:       'column-reverse': 'flex-col-reverse',
122:     },
123:   },
124: });
125: type IButtonProps = Omit<
126:   React.ComponentPropsWithoutRef<typeof UIButton>,
127:   'context'
128: > &
129:   VariantProps<typeof buttonStyle> & { className?: string };
130: const Button = React.forwardRef<
131:   React.ElementRef<typeof UIButton>,
132:   IButtonProps
133: >(({ className, variant = 'default', size = 'default', ...props }, ref) => {
134:   return (
135:     <UIButton
136:       ref={ref}
137:       {...props}
138:       className={buttonStyle({ variant, size, class: className })}
139:       context={{ variant, size }}
140:     />
141:   );
142: });
143: type IButtonTextProps = React.ComponentPropsWithoutRef<typeof UIButton.Text> &
144:   VariantProps<typeof buttonTextStyle> & { className?: string };
145: const ButtonText = React.forwardRef<
146:   React.ElementRef<typeof UIButton.Text>,
147:   IButtonTextProps
148: >(({ className, size, ...props }, ref) => {
149:   const { size: parentSize, variant: parentVariant } = useStyleContext(SCOPE);
150:   return (
151:     <UIButton.Text
152:       ref={ref}
153:       {...props}
154:       className={buttonTextStyle({
155:         parentVariants: {
156:           size: parentSize,
157:           variant: parentVariant,
158:         },
159:         size,
160:         class: className,
161:       })}
162:     />
163:   );
164: });
165: const ButtonSpinner = React.forwardRef<
166:   React.ElementRef<typeof UIButton.Spinner>,
167:   React.ComponentPropsWithoutRef<typeof UIButton.Spinner>
168: >(({ className, ...props }, ref) => {
169:   const { size: parentSize } = useStyleContext(SCOPE);
170:   return <UIButton.Spinner ref={ref} {...props} className={buttonSpinnerStyle({ parentVariants: { size: parentSize }, class: className })} />;
171: });
172: type IButtonIcon = React.ComponentPropsWithoutRef<typeof UIButton.Icon> &
173:   VariantProps<typeof buttonIconStyle> & {
174:     className?: string | undefined;
175:     as?: React.ElementType;
176:     height?: number;
177:     width?: number;
178:   };
179: const ButtonIcon = React.forwardRef<
180:   React.ElementRef<typeof UIButton.Icon>,
181:   IButtonIcon
182: >(({ className, size, ...props }, ref) => {
183:   const { size: parentSize, variant: parentVariant } = useStyleContext(SCOPE);
184:   if (typeof size === 'number') {
185:     return (
186:       <UIButton.Icon
187:         ref={ref}
188:         {...props}
189:         className={buttonIconStyle({ class: className })}
190:         size={size}
191:       />
192:     );
193:   } else if (
194:     (props.height !== undefined || props.width !== undefined) &&
195:     size === undefined
196:   ) {
197:     return (
198:       <UIButton.Icon
199:         ref={ref}
200:         {...props}
201:         className={buttonIconStyle({ class: className })}
202:       />
203:     );
204:   }
205:   return (
206:     <UIButton.Icon
207:       {...props}
208:       className={buttonIconStyle({
209:         parentVariants: {
210:           size: parentSize,
211:           variant: parentVariant,
212:         },
213:         size,
214:         class: className,
215:       })}
216:       ref={ref}
217:     />
218:   );
219: });
220: type IButtonGroupProps = React.ComponentPropsWithoutRef<typeof UIButton.Group> &
221:   VariantProps<typeof buttonGroupStyle>;
222: const ButtonGroup = React.forwardRef<
223:   React.ElementRef<typeof UIButton.Group>,
224:   IButtonGroupProps
225: >(
226:   (
227:     {
228:       className,
229:       space = 'md',
230:       isAttached = false,
231:       flexDirection = 'column',
232:       ...props
233:     },
234:     ref
235:   ) => {
236:     return (
237:       <UIButton.Group
238:         className={buttonGroupStyle({
239:           class: className,
240:           space,
241:           isAttached,
242:           flexDirection,
243:         })}
244:         {...props}
245:         ref={ref}
246:       />
247:     );
248:   }
249: );
250: Button.displayName = 'Button';
251: ButtonText.displayName = 'ButtonText';
252: ButtonSpinner.displayName = 'ButtonSpinner';
253: ButtonIcon.displayName = 'ButtonIcon';
254: ButtonGroup.displayName = 'ButtonGroup';
255: export { Button, ButtonGroup, ButtonIcon, ButtonSpinner, ButtonText };

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\components\\ui\\text\\index.tsx"
}
```

Read file D:\_Development\hesabak\src\components\ui\text\index.tsx, lines 1-48
1: import React from 'react';
2: 
3: import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';
4: import { Text as RNText } from 'react-native';
5: import { textStyle } from './styles';
6: 
7: type ITextProps = React.ComponentProps<typeof RNText> &
8:   VariantProps<typeof textStyle>;
9: 
10: const Text = React.forwardRef<React.ComponentRef<typeof RNText>, ITextProps>(
11:   function Text(
12:     {
13:       className,
14:       isTruncated,
15:       bold,
16:       underline,
17:       strikeThrough,
18:       size = 'md',
19:       sub,
20:       italic,
21:       highlight,
22:       ...props
23:     },
24:     ref
25:   ) {
26:     return (
27:       <RNText
28:         className={textStyle({
29:           isTruncated: isTruncated as boolean,
30:           bold: bold as boolean,
31:           underline: underline as boolean,
32:           strikeThrough: strikeThrough as boolean,
33:           size,
34:           sub: sub as boolean,
35:           italic: italic as boolean,
36:           highlight: highlight as boolean,
37:           class: className,
38:         })}
39:         {...props}
40:         ref={ref}
41:       />
42:     );
43:   }
44: );
45: 
46: Text.displayName = 'Text';
47: 
48: export { Text };

**Tool: shell**

**Input:**
```json
{
  "command": "git status --short; git branch -a; git log --oneline -5"
}
```

?? .agents/
?? opencode.json
?? skills-lock.json
  dev
* feature/auth-login-signup
  remotes/origin/HEAD -> origin/dev
  remotes/origin/dev
4bdad7b 📖 DOC: Add v1 product docs and feature specs
98850f5 🤖 TEST: Add auth domain and feature tests
1ae6868 📦 NEW: Build sign-in and sign-up screens
2f7cbed 🤖 TEST: Add auth Maestro flows
bbe9663 📖 DOC: Add auth feature specification


---

## Assistant

_Thinking:_

Interesting @expo/ui package exports don't include universal in package.json exports? The output showed exports list: ".", "./swift-ui", etc., no "./universal". Maybe universal is exported from root ".". Yes root export includes universal. Check node_modules/@expo/ui/build/universal components. Also note version 58.2.0. Let's verify universal exports exist.

**Tool: shell**

**Input:**
```json
{
  "command": "Get-ChildItem node_modules/@expo/ui/build/universal -Directory | Select-Object -ExpandProperty Name; Get-Content node_modules/@expo/ui/build/universal/index.d.ts -ErrorAction SilentlyContinue | Select-Object -First 80"
}
```

BottomSheet
Button
Checkbox
Collapsible
Column
FieldGroup
Host
Icon
List
ListItem
Picker
RNHostView
Row
ScrollView
Slider
Spacer
Switch
Text
TextInput
export * from './Host';
export * from './Column';
export * from './Row';
export * from './Text';
export * from './Button';
export * from './ScrollView';
export * from './Switch';
export * from './Slider';
export * from './Checkbox';
export * from './BottomSheet';
export * from './Collapsible';
export * from './FieldGroup';
export * from './Icon';
export * from './List';
export * from './ListItem';
export * from './Picker';
export * from './RNHostView';
export * from './Spacer';
export * from './State';
export { TextInput, type TextInputProps, type TextInputRef } from './TextInput';
export type { UniversalStyle, UniversalAlignment, UniversalBaseProps, UniversalDimension, } from './types';


**Tool: shell**

**Input:**
```json
{
  "command": "Get-Content src/components/ui/text/styles.tsx; Get-Content src/components/ui/input/index.tsx | Select-Object -First 80"
}
```

import { tva , isWeb } from '@gluestack-ui/utils/nativewind-utils';


const baseStyle = isWeb
  ? 'font-sans tracking-sm my-0 bg-transparent border-0 box-border display-inline list-none margin-0 padding-0 position-relative text-start no-underline whitespace-pre-wrap word-wrap-break-word'
  : '';

export const textStyle = tva({
  base: `text-foreground font-body ${baseStyle}`,

  variants: {
    isTruncated: {
      true: 'web:truncate',
    },
    bold: {
      true: 'font-bold',
    },
    underline: {
      true: 'underline',
    },
    strikeThrough: {
      true: 'line-through',
    },
    size: {
      '2xs': 'text-2xs',
      'xs': 'text-xs',
      'sm': 'text-sm',
      'md': 'text-base',
      'lg': 'text-lg',
      'xl': 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
      '4xl': 'text-4xl',
      '5xl': 'text-5xl',
      '6xl': 'text-6xl',
    },
    sub: {
      true: 'text-xs',
    },
    italic: {
      true: 'italic',
    },
    highlight: {
      true: 'bg-yellow-500',
    },
  },
});
'use client';
import React from 'react';
import { createInput } from '@gluestack-ui/core/input/creator';
import { View, Pressable, TextInput } from 'react-native';
import { tva , withStyleContext } from '@gluestack-ui/utils/nativewind-utils';

import { styled } from 'nativewind';
import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { UIIcon } from '@gluestack-ui/core/icon/creator';

const SCOPE = 'INPUT';

const StyledUIIcon = styled(UIIcon, { className: "style" });

const UIInput = createInput({
  Root: withStyleContext(View, SCOPE),
  Icon: StyledUIIcon,
  Slot: Pressable,
  Input: TextInput,
});


const inputStyle = tva({
  base: 'min-h-9 w-full flex-row items-center rounded-md border border-border  dark:bg-input/30 bg-transparent shadow-xs transition-[color,box-shadow] overflow-hidden data-[focus=true]:outline-none data-[focus=true]:border-ring dark:data-[focus=true]:border-ring data-[focus=true]:web:ring-[3px] data-[focus=true]:web:ring-ring/50 data-[invalid=true]:border-destructive/40 dark:data-[invalid=true]:border-destructive/40 data-[invalid=true]:web:ring-destructive/20 dark:data-[invalid=true]:web:ring-destructive/40 data-[disabled=true]:pointer-events-none data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50 px-3 gap-2',
});

const inputIconStyle = tva({
  base: 'justify-center items-center text-muted-foreground fill-none h-4 w-4',
});

const inputSlotStyle = tva({
  base: 'justify-center items-center web:disabled:cursor-not-allowed',
});

const inputFieldStyle = tva({
  base: 'flex-1 text-foreground text-sm md:text-sm py-1 h-full placeholder:text-muted-foreground  web:outline-none ios:leading-[0px] web:cursor-text web:data-[disabled=true]:cursor-not-allowed',
});

type IInputProps = React.ComponentProps<typeof UIInput> &
  VariantProps<typeof inputStyle> & { className?: string };
const Input = React.forwardRef<React.ComponentRef<typeof UIInput>, IInputProps>(
  function Input({ className, ...props }, ref) {
    return (
      <UIInput
        ref={ref}
        {...props}
        className={inputStyle({ class: className })}
        context={{}}
      />
    );
  }
);

type IInputIconProps = React.ComponentProps<typeof UIInput.Icon> &
  VariantProps<typeof inputIconStyle> & {
    className?: string;
    height?: number;
    width?: number;
  };

const InputIcon = React.forwardRef<
  React.ComponentRef<typeof UIInput.Icon>,
  IInputIconProps
>(function InputIcon({ className, ...props }, ref) {
  return (
    <UIInput.Icon
      ref={ref}
      {...props}
      className={inputIconStyle({ class: className })}
    />
  );
});

type IInputSlotProps = React.ComponentProps<typeof UIInput.Slot> &
  VariantProps<typeof inputSlotStyle> & { className?: string };

const InputSlot = React.forwardRef<
  React.ComponentRef<typeof UIInput.Slot>,
  IInputSlotProps
>(function InputSlot({ className, ...props }, ref) {


---

## Assistant

_Thinking:_

Okay. Universal @expo/ui has BottomSheet, Picker, Switch, Slider, List, FieldGroup, etc. No SegmentedControl universal, but community/segmented-control (drop-in? Actually export exists). For a consistent brand look, custom Pressable segmented controls with NativeWind may be better, while @expo/ui for bottom sheets and native pickers? Need careful: "expo-ui skill" says use BottomSheet, Switch, Slider, Menu, FieldGroup, List from @expo/ui. But @expo/ui universal BottomSheet renders native SwiftUI/Compose sheet, can embed RN content via RNHostView perhaps. Mixing styling: NativeWind can't style @expo/ui native components. A design plan can specify where native controls are used (iOS/Android native feeling) vs branded RN primitives. Since AGENTS.md and skills push @expo/ui, we should plan an explicit component matrix: @expo/ui universal for BottomSheet (wrapping RNHostView for form content), date pickers (Picker components), Switch for settings toggles, maybe native List for settings? Hmm. But @expo/ui List is native grouped rows; can embed custom? Probably with RNHostView. Complexity. Plan should call for a spike to validate @expo/ui BottomSheet + RNHostView with RTL and dynamic type before committing. The app is currently using gluestack UI for buttons/inputs, plus expo-symbols and expo-image. Material Design and Apple HIG.

I need to wait for subagent results. Meanwhile can inspect latest Expo docs via webfetch for @expo/ui universal and expo-router NativeTabs RTL? Maybe not necessary; plan level. But Context7 instructions say use Context7 for library facts. We could query Context7 for @expo/ui and expo-router NativeTabs maybe. The harness has context7 MCP tools; the instruction says always use Context7 before writing code/answering library facts. For this plan, we might mention specific @expo/ui API, so verify via Context7 or local .d.ts (even more reliable). I read local .d.ts partially. Could inspect universal BottomSheet and Picker .d.ts and NativeTabs for RTL/max tabs? Not essential now.

Let me check current i18n strings to understand tone (Persian). And check docs/clean-code/07-ACCESSIBILITY and 06-STYLING for constraints.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\lib\\i18n\\fa.ts"
}
```

Read file D:\_Development\hesabak\src\lib\i18n\fa.ts, lines 1-71
1: import type { Dictionary } from './types';
2: 
3: export const fa: Dictionary = {
4:   'common.appName': 'حسابک',
5:   'common.show': 'نمایش',
6:   'common.hide': 'پنهان',
7:   'common.showPassword': 'نمایش گذرواژه',
8:   'common.hidePassword': 'پنهان کردن گذرواژه',
9: 
10:   'tabs.home': 'خانه',
11:   'tabs.explore': 'کاوش',
12: 
13:   'auth.signIn.title': 'ورود',
14:   'auth.signIn.subtitle': 'مالی خود را با خیال راحت پیگیری کنید.',
15:   'auth.signIn.identifierLabel': 'ایمیل یا نام کاربری',
16:   'auth.signIn.identifierPlaceholder': 'you@example.com',
17:   'auth.signIn.passwordLabel': 'گذرواژه',
18:   'auth.signIn.passwordPlaceholder': 'گذرواژه شما',
19:   'auth.signIn.submit': 'ورود',
20:   'auth.signIn.submitting': 'در حال ورود…',
21:   'auth.signIn.noAccount': 'حساب ندارید؟',
22:   'auth.signIn.signUpLink': 'ثبت‌نام',
23: 
24:   'auth.signUp.title': 'ساخت حساب',
25:   'auth.signUp.subtitle': 'یک حساب برای همه موجودی‌ها.',
26:   'auth.signUp.usernameLabel': 'نام کاربری',
27:   'auth.signUp.usernamePlaceholder': 'jane_doe',
28:   'auth.signUp.emailLabel': 'ایمیل',
29:   'auth.signUp.emailPlaceholder': 'you@example.com',
30:   'auth.signUp.passwordLabel': 'گذرواژه',
31:   'auth.signUp.passwordPlaceholder': 'حداقل ۸ نویسه',
32:   'auth.signUp.submit': 'ساخت حساب',
33:   'auth.signUp.submitting': 'در حال ساخت حساب…',
34:   'auth.signUp.hasAccount': 'قبلاً حساب دارید؟',
35:   'auth.signUp.signInLink': 'ورود',
36: 
37:   'auth.strength.label': 'قدرت گذرواژه',
38:   'auth.strength.weak': 'ضعیف',
39:   'auth.strength.fair': 'متوسط',
40:   'auth.strength.good': 'خوب',
41:   'auth.strength.strong': 'قوی',
42:   'auth.strength.ruleLength': 'حداقل ۸ نویسه',
43:   'auth.strength.ruleCase': 'حروف بزرگ و کوچک انگلیسی',
44:   'auth.strength.ruleNumber': 'حداقل یک عدد',
45:   'auth.strength.ruleSymbol': 'حداقل یک نماد',
46:   'auth.strength.met': 'رعایت شده',
47:   'auth.strength.notMet': 'رعایت نشده',
48: 
49:   'auth.error.usernameRequired': 'نام کاربری را وارد کنید.',
50:   'auth.error.usernameInvalid': 'از ۳ تا ۲۰ حرف، عدد یا زیرخط استفاده کنید.',
51:   'auth.error.emailRequired': 'نشانی ایمیل را وارد کنید.',
52:   'auth.error.emailInvalid': 'یک نشانی ایمیل معتبر وارد کنید.',
53:   'auth.error.passwordRequired': 'گذرواژه را وارد کنید.',
54:   'auth.error.passwordTooShort': 'حداقل ۸ نویسه وارد کنید.',
55:   'auth.error.identifierRequired': 'ایمیل یا نام کاربری را وارد کنید.',
56:   'auth.error.invalidCredentials': 'ایمیل/نام کاربری یا گذرواژه نادرست است.',
57:   'auth.error.emailTaken': 'حسابی با این ایمیل از قبل وجود دارد.',
58:   'auth.error.usernameTaken': 'این نام کاربری قبلاً گرفته شده است.',
59:   'auth.error.identifierTooLong': 'ایمیل یا نام کاربری باید حداکثر ۲۵۴ نویسه باشد.',
60:   'auth.error.emailTooLong': 'نشانی ایمیل باید حداکثر ۲۵۴ نویسه باشد.',
61:   'auth.error.passwordTooLong': 'گذرواژه باید حداکثر ۱۲۸ نویسه باشد.',
62:   'auth.error.networkError': 'اتصال برقرار نشد. اتصال خود را بررسی و دوباره تلاش کنید.',
63:   'auth.error.unexpected': 'مشکلی پیش آمد. دوباره تلاش کنید.',
64: 
65:   'home.greeting': 'به حسابک خوش آمدید',
66:   'home.hello': 'سلام، {name}!',
67:   'home.signedInAs': 'وارد شده با @{username}',
68:   'home.yourName': 'نام شما',
69:   'home.namePlaceholder': 'نامی بنویسید…',
70:   'home.signOut': 'خروج',
71: };

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\src\\lib\\i18n\\en.ts"
}
```

Read file D:\_Development\hesabak\src\lib\i18n\en.ts, lines 1-69
1: export const en = {
2:   'common.appName': 'Hesabak',
3:   'common.show': 'Show',
4:   'common.hide': 'Hide',
5:   'common.showPassword': 'Show password',
6:   'common.hidePassword': 'Hide password',
7: 
8:   'tabs.home': 'Home',
9:   'tabs.explore': 'Explore',
10: 
11:   'auth.signIn.title': 'Sign in',
12:   'auth.signIn.subtitle': 'Track your money with confidence.',
13:   'auth.signIn.identifierLabel': 'Email or username',
14:   'auth.signIn.identifierPlaceholder': 'you@example.com',
15:   'auth.signIn.passwordLabel': 'Password',
16:   'auth.signIn.passwordPlaceholder': 'Your password',
17:   'auth.signIn.submit': 'Sign in',
18:   'auth.signIn.submitting': 'Signing in…',
19:   'auth.signIn.noAccount': "Don't have an account?",
20:   'auth.signIn.signUpLink': 'Sign up',
21: 
22:   'auth.signUp.title': 'Create your account',
23:   'auth.signUp.subtitle': 'One account for every balance.',
24:   'auth.signUp.usernameLabel': 'Username',
25:   'auth.signUp.usernamePlaceholder': 'jane_doe',
26:   'auth.signUp.emailLabel': 'Email',
27:   'auth.signUp.emailPlaceholder': 'you@example.com',
28:   'auth.signUp.passwordLabel': 'Password',
29:   'auth.signUp.passwordPlaceholder': 'At least 8 characters',
30:   'auth.signUp.submit': 'Create account',
31:   'auth.signUp.submitting': 'Creating account…',
32:   'auth.signUp.hasAccount': 'Already have an account?',
33:   'auth.signUp.signInLink': 'Sign in',
34: 
35:   'auth.strength.label': 'Password strength',
36:   'auth.strength.weak': 'Weak',
37:   'auth.strength.fair': 'Fair',
38:   'auth.strength.good': 'Good',
39:   'auth.strength.strong': 'Strong',
40:   'auth.strength.ruleLength': 'At least 8 characters',
41:   'auth.strength.ruleCase': 'Upper and lowercase letters',
42:   'auth.strength.ruleNumber': 'At least one number',
43:   'auth.strength.ruleSymbol': 'At least one symbol',
44:   'auth.strength.met': 'Met',
45:   'auth.strength.notMet': 'Not met',
46: 
47:   'auth.error.usernameRequired': 'Enter a username.',
48:   'auth.error.usernameInvalid': 'Use 3-20 letters, numbers or underscores.',
49:   'auth.error.emailRequired': 'Enter your email address.',
50:   'auth.error.emailInvalid': 'Enter a valid email address.',
51:   'auth.error.passwordRequired': 'Enter a password.',
52:   'auth.error.passwordTooShort': 'Use at least 8 characters.',
53:   'auth.error.identifierRequired': 'Enter your email or username.',
54:   'auth.error.invalidCredentials': 'Incorrect email/username or password.',
55:   'auth.error.emailTaken': 'An account with this email already exists.',
56:   'auth.error.usernameTaken': 'This username is already taken.',
57:   'auth.error.identifierTooLong': 'Use 254 characters or fewer.',
58:   'auth.error.emailTooLong': 'Use 254 characters or fewer.',
59:   'auth.error.passwordTooLong': 'Use 128 characters or fewer.',
60:   'auth.error.networkError': 'Could not connect. Check your connection and try again.',
61:   'auth.error.unexpected': 'Something went wrong. Please try again.',
62: 
63:   'home.greeting': 'Welcome to Hesabak',
64:   'home.hello': 'Hello, {name}!',
65:   'home.signedInAs': 'Signed in as @{username}',
66:   'home.yourName': 'Your name',
67:   'home.namePlaceholder': 'Type a name...',
68:   'home.signOut': 'Sign out',
69: } as const;

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\clean-code\\06-STYLING-RTL-I18N.md"
}
```

Read file D:\_Development\hesabak\docs\clean-code\06-STYLING-RTL-I18N.md, lines 1-177
1: # 06 — Styling, RTL, and i18n
2: 
3: **Rule:** build for Persian and RTL first. Left-to-right is the special case.
4: 
5: NativeWind 5 (with `react-native-css`) plus gluestack-ui components. Styles are
6: `className`, not inline objects, unless a value is genuinely dynamic.
7: 
8: ---
9: 
10: ## Styling rules
11: 
12: - `className` for everything expressible in a class. `style` only for computed values
13:   (`transform: [{ scale }]`, animated values).
14: - No hardcoded hex colours in feature code. Use the theme tokens from
15:   `src/constants/theme.ts` and the Tailwind config.
16: - No magic numbers for spacing. Use the scale (`p-4`, `gap-2`).
17: - Variants go through `tailwind-variants`, already a dependency, not through ad hoc
18:   ternaries in `className`.
19: - Dark mode: use semantic tokens (`bg-background`, `text-foreground`), never
20:   `bg-white` / `text-black`.
21: - Fixed widths and heights are a smell. Use `flex`, `min-w-0`, and aspect ratios.
22: 
23: ```tsx
24: // ❌
25: <View style={{ backgroundColor: '#fff', paddingLeft: 16 }} />
26: 
27: // ✅
28: <View className="bg-background ps-4" />
29: ```
30: 
31: ---
32: 
33: ## Logical properties, always
34: 
35: Physical `left`/`right`/`marginLeft`/`paddingRight` do not flip when the layout flips.
36: Logical equivalents do.
37: 
38: | Physical | Logical |
39: | --- | --- |
40: | `ml-4` | `ms-4` |
41: | `mr-4` | `me-4` |
42: | `pl-4` | `ps-4` |
43: | `pr-4` | `pe-4` |
44: | `left-0` | `start-0` |
45: | `right-0` | `end-0` |
46: | `text-left` | `text-start` |
47: | `text-right` | `text-end` |
48: | `border-l` | `border-s` |
49: | `rounded-l-lg` | `rounded-s-lg` |
50: 
51: `flexDirection: 'row'` already mirrors in RTL on React Native. `row-reverse` does not
52: mean "RTL" — do not use it as a hack.
53: 
54: ---
55: 
56: ## Enabling RTL
57: 
58: - Native: set `"supportsRTL": true` and force RTL where the product is Persian-only,
59:   then reload the app. `I18nManager.forceRTL` requires a restart to take effect.
60: - Web: set `dir="rtl"` on the root container. Expo Router web output is `server`
61:   (`app.json`), so the document direction must be set at the layout level.
62: - Verify both. A layout that only works in one direction is unfinished.
63: 
64: ```tsx
65: // src/app/_layout.web.tsx — web sets document direction
66: useEffect(() => {
67:   document.documentElement.dir = 'rtl';
68:   document.documentElement.lang = 'fa';
69: }, []);
70: ```
71: 
72: ```ts
73: // native — must run before the first render, restart required
74: I18nManager.allowRTL(true);
75: I18nManager.forceRTL(true);
76: ```
77: 
78: `dir` is a DOM attribute. Do not pass it to a React Native `View` on native.
79: 
80: ---
81: 
82: ## Persian typography
83: 
84: - Font: one Persian-capable family, loaded once with `expo-font`. Do not mix families
85:   per screen.
86: - **Never apply `letter-spacing`.** It breaks the joining of Persian letters.
87: - Increase line height for Persian (`leading-7`+); the script has more ascenders and
88:   descenders than Latin.
89: - Persian text is smaller at the same size than Latin at the same size — check at 100%
90:   and at the largest system font.
91: - Do not use `text-transform: uppercase`. It is meaningless and breaks the script.
92: - Keep ZWNJ (`\u200C`) intact. `می‌رود` is not `میرود`.
93: 
94: ---
95: 
96: ## Numbers, currency, and dates
97: 
98: ```ts
99: const amount = new Intl.NumberFormat('fa-IR').format(balance);
100: const date = new Intl.DateTimeFormat('fa-IR', { calendar: 'persian', dateStyle: 'medium' }).format(d);
101: ```
102: 
103: Rules:
104: 
105: - Format at the edge. Store numbers and ISO strings; format in the component.
106: - Never store a formatted string, and never parse one back.
107: - Currency comes from the data (`CurrencyCode`), not from a hardcoded symbol.
108: - Latin digits inside Persian text are acceptable only when the product decides so —
109:   decide once, apply everywhere.
110: - Do not hand-roll Jalali conversion. `Intl` with `calendar: 'persian'` is available in
111:   Hermes with full ICU; verify on device, and fall back to a library only if a target
112:   platform lacks it.
113: 
114: ---
115: 
116: ## Icons and images
117: 
118: - Directional icons (chevrons, arrows, back) flip in RTL.
119: - Logos, charts, and real-world objects do not flip.
120: - Flip with `transform: [{ scaleX: -1 }]` on the icon only, never on a container.
121: 
122: ```tsx
123: <ChevronLeft className="rtl:-scale-x-100" />
124: ```
125: 
126: If the `rtl:` variant does not apply in the current NativeWind build, mirror via
127: `I18nManager.isRTL` in a small `DirectionalIcon` wrapper — one place, not scattered.
128: 
129: ---
130: 
131: ## Strings
132: 
133: - No user-facing string is written inline in a component. It goes through the
134:   translation layer so it can be corrected without touching logic.
135: - Persian strings live in one place, not duplicated across screens.
136: - Pluralisation and number agreement are handled by the formatter, not by string
137:   concatenation.
138: - English is not a fallback that ships accidentally. If a string is missing, it is a bug.
139: 
140: ---
141: 
142: ## Layout checks
143: 
144: Every screen is checked at:
145: 
146: - 320 pt wide (small phone) and a tablet width
147: - largest system font size (Dynamic Type / font scale)
148: - RTL and LTR
149: - light and dark
150: - with the longest realistic Persian string from the fixtures
151: 
152: ---
153: 
154: ## Verify
155: 
156: ```bash
157: # physical direction properties
158: git grep -nE "(margin|padding)(Left|Right)|style=\{\{[^}]*(left|right):" -- "src/**"
159: # hardcoded colours
160: git grep -nE "#[0-9a-fA-F]{3,8}" -- "src/features/**"
161: # letter spacing
162: git grep -n "tracking-"
163: # inline user-facing Persian strings in components
164: git grep -nE ">[^<{]*[\u0600-\u06FF]" -- "src/features/**/components/**"
165: ```
166: 
167: ---
168: 
169: ## Checklist
170: 
171: - [ ] Logical utilities only (`ms`/`me`/`ps`/`pe`/`start`/`end`/`text-start`)
172: - [ ] Theme tokens, no hardcoded colours, dark mode works
173: - [ ] Persian font loaded, no letter-spacing, line height increased
174: - [ ] Numbers, currency, and dates formatted with `Intl` at the edge
175: - [ ] Directional icons flip, logos do not
176: - [ ] Strings centralised, no inline Persian in components
177: - [ ] Verified at 320 pt, max font scale, both directions, both themes

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\clean-code\\07-ACCESSIBILITY.md"
}
```

Read file D:\_Development\hesabak\docs\clean-code\07-ACCESSIBILITY.md, lines 1-149
1: # 07 — Accessibility
2: 
3: **Rule:** every screen is usable with a screen reader, at maximum font size, and
4: without relying on colour.
5: 
6: This is a finance app. Users check balances in bright sunlight, with one hand, at large
7: text sizes, and with TalkBack or VoiceOver. Accessibility is not a later phase.
8: 
9: ---
10: 
11: ## Labels, roles, hints
12: 
13: ```tsx
14: <Pressable
15:   accessibilityRole="button"
16:   accessibilityLabel="افزودن تراکنش"
17:   accessibilityHint="فرم ثبت تراکنش جدید را باز می‌کند"
18:   onPress={openForm}
19: >
20:   <PlusIcon />
21: </Pressable>
22: ```
23: 
24: | Prop | Use |
25: | --- | --- |
26: | `accessibilityRole` | `button`, `link`, `header`, `image`, `switch`, `tab`, `summary` |
27: | `accessibilityLabel` | what it is; required when the control has only an icon |
28: | `accessibilityHint` | what happens on activation; only when non-obvious |
29: | `accessibilityState` | `disabled`, `selected`, `checked`, `busy` |
30: | `accessibilityValue` | `now`/`min`/`max`/`text` for sliders and progress |
31: | `accessibilityLiveRegion` | Android: announce changing text (errors, balances) |
32: | `accessibilityElementsHidden` / `importantForAccessibility` | hide decorative layers |
33: 
34: Rules:
35: 
36: - Every interactive element is reachable and has a label.
37: - Icon-only buttons **must** have a label. An unlabeled `Pressable` is invisible to a
38:   screen reader.
39: - Do not put a label on a `View` that contains focusable children — it swallows them.
40: - Group a row with `accessible={true}` when it reads as one unit, and make sure the
41:   label includes every value the row shows.
42: 
43: ---
44: 
45: ## Touch targets
46: 
47: Minimum **44 × 44 pt** on iOS, **48 × 48 dp** on Android.
48: 
49: ```tsx
50: // ❌ a 16 pt icon with no hit area
51: <Pressable onPress={close}><CloseIcon width={16} /></Pressable>
52: 
53: // ✅
54: <Pressable hitSlop={12} className="h-11 w-11 items-center justify-center" onPress={close}>
55:   <CloseIcon width={16} />
56: </Pressable>
57: ```
58: 
59: - Space adjacent targets at least 8 pt apart.
60: - Never place a destructive action next to a common one without spacing.
61: - Swipe-only actions always have a visible alternative.
62: 
63: ---
64: 
65: ## Text and scaling
66: 
67: - Never set a fixed `height` on a container that holds text. It clips at large font sizes.
68: - `numberOfLines` with `ellipsizeMode` where truncation is acceptable; otherwise let it wrap.
69: - `allowFontScaling` stays on (default). Do not disable it to protect a layout — fix the layout.
70: - Minimum body size 16 pt; secondary text no smaller than 13 pt.
71: - Test at 200% font scale. If a screen breaks, it is broken for a real user.
72: 
73: ---
74: 
75: ## Contrast and colour
76: 
77: - Body text ≥ 4.5:1 against its background; large text ≥ 3:1.
78: - Never encode meaning in colour alone. A red amount also needs a sign, a label, or an icon.
79: - Error text is not just red — it is red **and** text that says what is wrong.
80: - Dark mode is checked separately; tokens usually pass, hardcoded values usually do not.
81: - Focus indicators are visible in both themes.
82: 
83: ---
84: 
85: ## Forms
86: 
87: - Every input has a visible label, not just a placeholder. Placeholders disappear on typing.
88: - Associate errors with the field: `accessibilityHint` or a live region, not only a red border.
89: - Announce submission results: success and failure both.
90: - Autofill hints (`autoComplete`, `textContentType`) help everyone, including assistive tech.
91: - Keyboard type matches the data (`email-address`, `numeric`).
92: 
93: ---
94: 
95: ## Motion
96: 
97: - Respect reduce-motion: `AccessibilityInfo.isReduceMotionEnabled()`.
98: - No essential information conveyed only by animation.
99: - No flashing above 3 Hz.
100: - Animations under 300 ms for feedback; longer transitions are decorative and skippable.
101: 
102: ---
103: 
104: ## RTL and accessibility
105: 
106: - Reading order follows the visual order in both directions.
107: - Screen-reader traversal order is set explicitly when the visual order differs from the
108:   DOM/tree order.
109: - Persian labels read naturally: label the control by its action, not by its icon name.
110: 
111: ---
112: 
113: ## Lists and long content
114: 
115: - Headers use `accessibilityRole="header"` so screen readers can jump between sections.
116: - Long lists announce position where useful ("3 of 12").
117: - Empty states are announced, not just visually empty.
118: 
119: ---
120: 
121: ## Verify
122: 
123: Manual, on device, with a screen reader on:
124: 
125: 1. Enable TalkBack (Android) / VoiceOver (iOS).
126: 2. Navigate the feature with the screen reader only, no sight.
127: 3. Set font scale to maximum and repeat.
128: 4. Check contrast with a picker on the primary text and the error text.
129: 
130: ```bash
131: # interactive elements without a label
132: git grep -n "Pressable" -- "src/features/**"
133: git grep -n "accessibilityLabel" -- "src/features/**"
134: # disabled font scaling
135: git grep -n "allowFontScaling={false}"
136: ```
137: 
138: ---
139: 
140: ## Checklist
141: 
142: - [ ] Every interactive element has a role and a label
143: - [ ] Icon-only buttons labelled
144: - [ ] Touch targets ≥ 44 pt, spaced
145: - [ ] Layout survives 200% font scale
146: - [ ] Contrast ≥ 4.5:1, meaning never colour-only
147: - [ ] Inputs have visible labels and announced errors
148: - [ ] Reduce-motion respected, no essential animation
149: - [ ] Screen-reader pass completed on device

---

## Assistant

_Thinking:_

Good context. Now wait for subagents. They may take a few minutes. While waiting, maybe I can research expo-router NativeTabs dynamic labels RTL? Not necessary for UX plan. Maybe look at .maestro flows for conventions and app icon status. Not needed.

Need final deliverable: a UI/UX design plan, presented in conversation (Plan mode, no plan files unless explicitly asked; user asked "Plan out UI/UX design of the app" — that's a plan in conversation). Should be actionable, AAA-quality, grounded in research. Should probably include:
- Design vision & principles
- Audit of current state vs target
- Competitive benchmarks & what we borrow
- Information architecture/navigation & screen flows (onboarding, home, add transaction, mark paid, lists, analysis, settings, lock)
- Design system: color tokens light/dark with contrast, typography, spacing/radius/elevation, iconography, motion, haptics, content tone (fa/en)
- Component inventory and platform strategy (@expo/ui vs RN/NativeWind, gluestack, charts, date picker)
- RTL/Persian-first rules
- Accessibility requirements
- Implementation phases mapped to existing roadmap branches/steps
- Verification: usability tests, design QA checklist, acceptance gates
- Open decisions/questions for the user via `question` tool maybe. Since the plan may need decisions: e.g., brand visual direction (distinctive color vs neutral), quick-add pattern (center FAB vs header button vs tab?), whether to allow spec changes (e.g., dashboard order grouping, add undo toast), whether to use @expo/ui native controls vs custom branded controls. Also maybe ask if they want plan written to file (given Plan mode restriction). The instructions: use question tool for decisions that genuinely need user input. I can ask a couple at end: (1) Visual direction: distinctive warm teal/emerald + coral or calm "paper" neutral with one accent? (2) Quick-add placement? (3) Should plan also produce design docs/ tokens in docs/design? Since plan mode cannot write files, ask if they want it saved. But likely they want the plan in chat. We can ask decision on design direction after presenting options. Better to wait for research to make recommendations.

Let me check whether background results arrived. None yet in transcript; I shouldn't poll. I could continue reading specs 11 export and glossary, or inspect current metadata (splash icon default Expo). Read 11-EXPORT quickly and glossary. Also docs/README index maybe mention existing design docs.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\specs\\11-EXPORT.md"
}
```

Read file D:\_Development\hesabak\docs\specs\11-EXPORT.md, lines 1-254
1: # Spec 11 — Export and Backup
2: 
3: JSON full backup and CSV transaction export via the system share sheet. Branch:
4: `feature/settings-export` (part of step 10).
5: 
6: ---
7: 
8: ## Scope
9: 
10: ### In scope
11: 
12: - **JSON full backup:** a single JSON document containing the complete
13:   `LedgerData` snapshot plus wrapper metadata, preserving everything needed to
14:   restore by hand or by a future import tool.
15: - **CSV transactions:** one row per transaction (including both transfer legs,
16:   adjustments, debt payments) for spreadsheet use; UTF-8 with BOM so Excel
17:   displays Persian text correctly; ASCII digits.
18: - **Delivery:** write file to app cache directory, open system share sheet
19:   (`expo-sharing` `shareAsync`), delete the temp file after sharing (success or
20:   failure) using `expo-file-system`.
21: - Entry: Settings → Export backup; user chooses "JSON backup (full)" or
22:   "CSV (transactions only)". No automatic or background export.
23: - Canonical values in exports: **Toman** integers and ASCII digits regardless of
24:   the in-app Rial display setting (display toggle is not applied to exported
25:   numbers); JSON includes `settings.currencyDisplay` so context is preserved.
26: - Export snapshot is read-only; never mutates ledger.
27: - Error handling: sharing unavailable → translated message; write failure →
28:   translated error; dismissed share sheet is not an error.
29: 
30: ### Out of scope
31: 
32: - Import or restore UI (D17/D26).
33: - `.xlsx`/Excel writer; `xlsx` package is rejected (vulnerable npm version only).
34: - PDF/print export, chart images, tax reports.
35: - Cloud upload, email sending, clipboard copy.
36: - Scheduled/automatic backups.
37: - Encrypting the export file with a password.
38: - Selecting a custom field set or column mapping.
39: 
40: ---
41: 
42: ## User stories
43: 
44: - As a user, I want a complete machine-readable backup of my ledger I can save
45:   or send to myself before switching phones.
46: - As a user, I want a CSV I can open in Excel or Google Sheets to see my
47:   transactions.
48: - As a Persian user, I want the CSV to open with Persian text intact in Excel.
49: 
50: ---
51: 
52: ## Formats
53: 
54: ### JSON
55: 
56: File name: `hesabak-backup-YYYYMMDD-HHmmss.json` (ASCII digits, local time).
57: 
58: ```json
59: {
60:   "format": "hesabak-backup",
61:   "formatVersion": 1,
62:   "exportedAt": "2026-12-20T09:30:00.000Z",
63:   "appVersion": "1.0.0",
64:   "data": { "ledger": {}, "settings": {}, "accounts": [], "categories": [],
65:             "transactions": [], "recurringRules": [], "jobs": [],
66:             "hourLogs": [], "budgets": [] }
67: }
68: ```
69: 
70: - `data` is the exact `LedgerData` shape (`schemaVersion` inside `ledger`).
71: - No derived values, no passwords/secrets (none exist on device), no device
72:   identifiers.
73: - UTF-8, no BOM; pretty-print with 2 spaces (human-readable backup). Persian
74:   text stored unescaped where JSON allows.
75: 
76: ### CSV
77: 
78: File name: `hesabak-transactions-YYYYMMDD-HHmmss.csv` (ASCII digits).
79: 
80: Header (D39d, updated for debt split):
81: 
82: ```
83: date,type,amount_toman,account,category,note,transfer_id,job_id,recurring_id,principal_toman,interest_toman
84: ```
85: 
86: Columns:
87: 
88: | Column | Value |
89: | --- | --- |
90: | `date` | `YYYY-MM-DD` actual day (Gregorian ISO, calendar-neutral) |
91: | `type` | machine token: `expense`, `income`, `transfer_out`, `transfer_in`, `debt_payment`, `adjustment` |
92: | `amount_toman` | integer Toman: positive magnitude for expense/income/transfer; signed for adjustment; `principal + interest` for debt_payment |
93: | `account` | account name (literal as stored) |
94: | `category` | resolved category display name in current UI language (seeded translated; custom literal); empty when none |
95: | `note` | literal note; CSV-escaped (quotes doubled, fields with comma/quote/newline quoted) |
96: | `transfer_id` | shared transfer id or empty |
97: | `job_id` | job id or empty |
98: | `recurring_id` | recurring rule id or empty |
99: | `principal_toman` | debt_payment principal; empty otherwise |
100: | `interest_toman` | debt_payment interest; empty otherwise |
101: 
102: - Rows ordered date desc, then createdAt desc (same as app).
103: - UTF-8 **with BOM** (`\uFEFF` prefix) for Excel.
104: - Line ending `\n` or `\r\n` (documented constant; use `\r\n` for Excel
105:   compatibility).
106: - CSV injection safety: values beginning with `=`, `+`, `-`, `@` in
107:   `account`/`category`/`note` are prefixed with a single quote `'` so
108:   spreadsheets don't execute formulas (numeric columns are exempt).
109: - Both transfer legs exported; both debt principal/interest columns exported.
110: 
111: ---
112: 
113: ## Data touched
114: 
115: Pure serializers in `src/lib/finance/export/`:
116: 
117: ```ts
118: buildBackupJson(data, meta: { exportedAt: string; appVersion: string }): string
119: buildTransactionsCsv(data, locale: Locale): string
120: ```
121: 
122: Repository: none (read snapshot). File/share adapter in
123: `src/lib/export/share-file.ts` wrapping `expo-file-system` + `expo-sharing`
124: (platform module; tested with jest mocks + manual device pass).
125: 
126: - Cache directory paths: `FileSystem.cacheDirectory + filename` (SDK 58 API per
127:   docs; use current `expo-file-system` API at implementation).
128: - Write → `Sharing.isAvailableAsync()` → `Sharing.shareAsync(uri, { mimeType,
129:   UTI? })` → `finally` delete file if exists.
130: - Share sheet dismissed → resolve quietly.
131: - No external storage permissions.
132: 
133: ---
134: 
135: ## Screens / UI
136: 
137: - Settings → **Export backup** opens a small sheet/screen:
138:   - "JSON backup — complete ledger, restorable in the future"
139:   - "CSV transactions — opens in Excel/Sheets"
140:   - helper note: "Amounts are in Toman."
141:   - While generating/sharing: pending state disables actions.
142:   - Success/dismiss returns to settings; failure shows translated inline error.
143: - No import button.
144: 
145: ---
146: 
147: ## Rules and edge cases
148: 
149: - Empty ledger (onboarded, no transactions): JSON still valid with empty arrays;
150:   CSV still has header row only.
151: - Very large ledger: serializers synchronous string builders; acceptable for
152:   local scale; test with a few thousand transactions; share file maybe a few MB.
153: - File cleanup always runs in `finally`; if deletion fails, log-free ignore
154:   (cache cleared by OS).
155: - Repeated export taps prevented while pending.
156: - Locale switch: CSV category names resolved in current language (seeded
157:   categories translated) — documented; JSON keeps `nameKey`/`name` raw.
158: - Rial display toggle does not affect exports.
159: - CSV fields containing commas, quotes, newlines, Persian digits, ZWNJ,
160:   leading `=+-@` handled by escaper/formula guard.
161: - File names never contain user text (no path traversal); fixed ASCII pattern.
162: 
163: ---
164: 
165: ## Acceptance criteria
166: 
167: - **AC-1** *(unit)* — `buildBackupJson` output parses to the wrapper shape
168:   (`format`, `formatVersion: 1`, `exportedAt`, `appVersion`, `data`) and `data`
169:   deep-equals the input `LedgerData`; contains no derived fields or secrets.
170: - **AC-2** *(unit)* — `buildTransactionsCsv` emits header + one row per
171:   transaction ordered date desc/createdAt desc with the documented columns,
172:   types, and amounts (debt payment amounts = principal + interest with both
173:   split columns filled; adjustment signed; transfer legs both present).
174: - **AC-3** *(unit)* — CSV quoting, BOM, `\r\n`, and formula-injection prefixing
175:   are correct for notes/names containing `, " \n = + - @` and Persian/ZWNJ text.
176: - **AC-4** *(unit)* — Exports always use canonical Toman and ASCII digits
177:   regardless of `currencyDisplay: rial` or locale; JSON preserves raw
178:   `nameKey`/`name`; CSV resolves category display names in the passed locale.
179: - **AC-5** *(unit)* — Empty ledger produces valid JSON with empty arrays and a
180:   header-only CSV.
181: - **AC-6** *(unit, mocked platform modules)* — Export writes to cache, opens
182:   share sheet with correct MIME types (`application/json`, `text/csv`), deletes
183:   the temp file on success, cancellation, and write/share failure; share
184:   unavailable surfaces a translated error; pending state prevents duplicate
185:   runs.
186: - **AC-7** *(component)* — Settings export entry presents both options and
187:   helper note (Toman), translated and accessible in both languages and themes.
188: - **AC-8** *(manual)* — Share sheet opens on iOS and Android dev build with a
189:   JSON and a CSV; CSV opens in Excel/Sheets with Persian text intact; temp files
190:   are gone from cache afterwards.
191: 
192: ---
193: 
194: ## Mock fields consumed
195: 
196: Serializers take the real `LedgerData`; fixtures: rich mixed ledger (all
197: transaction types, both transfer legs, debt payments with principal/interest,
198: adjustments, long Persian notes, formula-leading note `=SUM(A1)`), empty ledger,
199: large ledger fixture (~1,000 transactions for sanity). No new mocked backend
200: fields.
201: 
202: ---
203: 
204: ## Edge cases
205: 
206: - Note containing only quotes/newlines; note with leading `-` (e.g. `-test`).
207: - Zero transactions.
208: - Transaction with null category, archived category (resolved name still
209:   present), archived account name still literal.
210: - Currency display Rial enabled during export (must remain Toman).
211: - Time of export crossing midnight/month boundary (uses snapshot at call).
212: - Share sheet unavailable (simulator/emulator) → error message.
213: - File write failure (disk full) → error message, no share call.
214: - Concurrent double-tap.
215: - App version undefined → fallback `'1.0.0'`.
216: 
217: ---
218: 
219: ## Security notes
220: 
221: - `03-DATA-AT-REST.md` — exports are **deliberately user-initiated unencrypted
222:   files** containing all financial data: write only to app cache, share only
223:   through the OS share sheet chosen by the user, delete immediately after; never
224:   write to external storage, never log content; document residual risk that a
225:   shared file leaves the app's control.
226: - `08-PRIVACY-AND-LOGGING.md` — never log CSV/JSON content or file paths with
227:   personal data.
228: - `07-DEPENDENCIES-AND-SUPPLY-CHAIN.md` — only `expo-sharing` and
229:   `expo-file-system` added (no xlsx, no CDN).
230: 
231: ## Test mapping
232: 
233: - serializer unit tests standalone: AC-1..AC-5.
234: - share adapter tests with mocked `expo-sharing`/`expo-file-system`: AC-6.
235: - export UI component: AC-7.
236: - manual device: AC-8.
237: 
238: ---
239: 
240: ## Tasks
241: 
242: - [ ] Pure `buildBackupJson` + `buildTransactionsCsv` with tests (AC-1..5).
243: - [ ] Install `expo-sharing`, `expo-file-system` (`pnpm expo install`).
244: - [ ] Share adapter: write cache, share, cleanup, error mapping; tests (AC-6).
245: - [ ] Settings export sheet/actions + pending/error states (AC-7).
246: - [ ] Translation keys; manual device pass (AC-8).
247: - [ ] Update `security/03-DATA-AT-REST.md` if implementation reveals new file
248:       paths/flows.
249: 
250: ## References
251: 
252: - [`DATA_MODEL.md`](../DATA_MODEL.md), [`DECISIONS.md`](../DECISIONS.md)
253:   (D05, D17, D23, D26, D39d), [`security/03-DATA-AT-REST.md`](../security/03-DATA-AT-REST.md),
254:   `specs/10-SETTINGS.md`.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\README.md"
}
```

Read file D:\_Development\hesabak\docs\README.md, lines 1-51
1: # Hesabak Documentation
2: 
3: Index of every document in this folder. Start with the overview, then read the
4: spec that matches the feature you are building.
5: 
6: ---
7: 
8: ## Product and design
9: 
10: | Doc | Read it when |
11: | --- | --- |
12: | [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) | you need the product goals, scope, and principles |
13: | [`GLOSSARY.md`](./GLOSSARY.md) | a domain term or its Persian equivalent is unclear |
14: | [`DECISIONS.md`](./DECISIONS.md) | you need to know *why* something is the way it is |
15: | [`DATA_MODEL.md`](./DATA_MODEL.md) | defining types, repositories, aggregates, or storage |
16: | [`LOCALIZATION.md`](./LOCALIZATION.md) | touching language, calendar, currency, digits, or RTL |
17: | [`ROADMAP.md`](./ROADMAP.md) | starting a step, checking prerequisites, or planning order |
18: 
19: ## Feature specs
20: 
21: One file per feature. Each spec carries scope, user stories, data, rules, edge
22: cases, numbered acceptance criteria, and test mapping.
23: 
24: | Doc | Feature |
25: | --- | --- |
26: | [`specs/00-SCREEN-MAP.md`](./specs/00-SCREEN-MAP.md) | routes, 5 tabs, icons, navigation map |
27: | [`specs/01-ONBOARDING.md`](./specs/01-ONBOARDING.md) | first-run flow and seed data |
28: | [`specs/02-APPEARANCE.md`](./specs/02-APPEARANCE.md) | theme, font, language, Rial toggle, restart prompt |
29: | [`specs/03-ACCOUNTS-AND-CATEGORIES.md`](./specs/03-ACCOUNTS-AND-CATEGORIES.md) | accounts, opening balances, seeded and custom categories |
30: | [`specs/04-TRANSACTIONS.md`](./specs/04-TRANSACTIONS.md) | expense, income, transfer, adjustment, edit/delete, date picker |
31: | [`specs/05-JOBS-AND-INCOME.md`](./specs/05-JOBS-AND-INCOME.md) | jobs, auto salary, hour logging, project payments |
32: | [`specs/06-RECURRING-AND-DEBTS.md`](./specs/06-RECURRING-AND-DEBTS.md) | bills, subscriptions, debts, mark paid, overdue |
33: | [`specs/07-BUDGETS.md`](./specs/07-BUDGETS.md) | overall and per-category budgets, periods, progress |
34: | [`specs/08-DASHBOARD.md`](./specs/08-DASHBOARD.md) | home screen content and quick actions |
35: | [`specs/09-ANALYSIS.md`](./specs/09-ANALYSIS.md) | charts via `react-native-chart-kit` |
36: | [`specs/10-SETTINGS.md`](./specs/10-SETTINGS.md) | profile, appearance, accounts, categories, app lock |
37: | [`specs/11-EXPORT.md`](./specs/11-EXPORT.md) | JSON backup and CSV export via share sheet |
38: | [`specs/12-ACCESSIBILITY-AND-TESTS.md`](./specs/12-ACCESSIBILITY-AND-TESTS.md) | cross-cutting a11y bar and testing policy |
39: 
40: ## Process
41: 
42: | Doc | Read it when |
43: | --- | --- |
44: | [`DEVELOPMENT_PIPELINE.md`](./DEVELOPMENT_PIPELINE.md) | moving through Planning → Coding → Testing → Validation |
45: | [`ARCHITECTURE.md`](./ARCHITECTURE.md) | deciding where code lives |
46: | [`MOCK_DATA.md`](./MOCK_DATA.md) | writing fixtures or swapping a repository |
47: | [`TESTING.md`](./TESTING.md) | writing Jest or Maestro tests |
48: | [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md) | branching, committing, merging |
49: | [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md) | writing a commit message |
50: | [`security/`](./security/) | any auth, storage, input, network, dependency, or privacy work |
51: | [`clean-code/`](./clean-code/) | writing or reviewing code |

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\GLOSSARY.md"
}
```

Read file D:\_Development\hesabak\docs\GLOSSARY.md, lines 1-55
1: # Glossary
2: 
3: Domain language used across specs, code, and tests. Use the **Term** column in
4: code and identifiers; the **فارسی** column is the intended UI wording (exact keys
5: are added to `src/lib/i18n/{en,fa}.ts` when the feature is built).
6: 
7: | Term | Meaning | فارسی |
8: | --- | --- | --- |
9: | Ledger | The single local dataset: all accounts, categories, transactions, rules, jobs, budgets, settings. | دفتر |
10: | Account | A place money lives: cash, bank account, or card. Owns an opening balance. | حساب |
11: | Opening balance | The balance an account starts with at creation. Locked once the account has a transaction (except via adjustment). | موجودی اولیه |
12: | Balance | Computed account total: opening balance plus inflows minus outflows. May be negative. | موجودی |
13: | Archived | Hidden from pickers and active totals but preserved for history. Applies to accounts, categories, budgets. | بایگانی‌شده |
14: | Category | Expense or income classification. Seeded bilingual or custom. | دسته‌بندی |
15: | Transaction | A money movement that changes one or two account balances. Single source of truth. | تراکنش |
16: | Expense | Consumption outflow. Counts in expense totals, budgets, category analysis. | هزینه |
17: | Income | Inflow that is not a transfer, adjustment, or debt principal. Counts in income totals. | درآمد |
18: | Transfer | Moving money between two of the user's own accounts. Two linked legs sharing `transferId`. Excluded from totals. | انتقال |
19: | Transfer leg | One side of a transfer (`out` on the source account, `in` on the destination). | — |
20: | Adjustment | Balance correction on one account. Signed amount, excluded from income/expense/budgets/analysis. | اصلاح موجودی |
21: | Debt payment | Payment against a recurring debt rule. Carries `principal` and `interest`. | پرداخت بدهی |
22: | Principal | The borrowed/lent amount portion of a debt payment. Excluded from expense totals. | اصل بدهی |
23: | Interest | The cost (payable) or earning (receivable) portion of a debt payment. Enters income/expense. | سود |
24: | Recurring rule | Bill, subscription, or debt with a cadence, account, and one current due date. | مورد تکرارشونده |
25: | Bill | Recurring payable such as rent, utility, or installment. | قبض |
26: | Subscription | Recurring service charge. | اشتراک |
27: | Debt | Recurring obligation with a principal total and direction. | بدهی |
28: | Payable | Direction meaning "I owe it": paying reduces the account and the debt. | بدهکار (بدهی) |
29: | Receivable | Direction meaning "owed to me": receiving increases the account and reduces what is owed. | طلبکار (طلب) |
30: | Counterparty | The other party in a recurring/debt rule. | طرف حساب |
31: | Cadence | Recurrence pattern: daily, weekly, monthly, yearly, with an interval. | دوره تکرار |
32: | Occurrence | One instance of a recurring rule, identified by its due date. | نوبت |
33: | Due | An occurrence whose date is today or earlier and not yet settled. | سررسید |
34: | Overdue | A due occurrence whose date is before today. One per rule, never a backlog. | معوق |
35: | Mark paid | User action that settles the current due occurrence and generates a transaction. | ثبت پرداخت |
36: | Job | A source of salary/freelance income: hourly, weekly, monthly, or project. | شغل |
37: | Salary | Auto-posted income from a weekly or monthly job on its payday. | حقوق |
38: | Payday | Day the salary is posted: weekday (weekly job) or day of month (monthly job). | روز واریز |
39: | Hour log | Record of hours worked for an hourly job; generates an income transaction. | ثبت ساعت |
40: | Project job | Fixed-total job paid in one or more partial postings until marked complete. | پروژه‌ای |
41: | Posting | An income transaction generated from a job. | واریز حقوق |
42: | Period | A day, week, or month bucket in the ledger's canonical calendar. | دوره |
43: | Period key | Start date of a period as a `YYYY-MM-DD` Gregorian date; stable identifier for buckets and salary idempotency. | کلید دوره |
44: | Canonical calendar | The calendar fixed at onboarding: `jalali` or `gregorian`. Controls period boundaries. | تقویم مبنا |
45: | Jalali | Persian (Solar Hijri) calendar, e.g. 1405/08/29. Week starts Saturday. | جلالی |
46: | Gregorian | Solar calendar used in English mode (ISO dates). Week starts Monday. | میلادی |
47: | Toman | Canonical money unit stored as an integer. | تومان |
48: | Rial | Display projection: Toman × 10. Never an input unit. | ریال |
49: | Budget | A spending limit for a period: overall or per-category. | بودجه |
50: | Scope | A budget is either `overall` or `category`. | دامنه بودجه |
51: | Over budget | Spending in the period exceeds the budget amount. Visual state only. | بیش از بودجه |
52: | Analysis | Screen with 6-period trend and category breakdown charts. | تحلیل |
53: | Onboarding | First-run flow that creates the ledger. | راه‌اندازی اولیه |
54: | App lock | Biometric/passcode gate on launch and resume. Local deterrence, not encryption. | قفل برنامه |
55: | Seed categories | Built-in bilingual categories shipped with every ledger. | دسته‌بندی‌های پیش‌فرض |

---

## Assistant

_Thinking:_

Now subagents still running. Need to wait? I can't sleep/poll. If I end response now, I would tell user what launched. But the task is planning; better wait for their reports. The harness says background results come as user-role messages while I continue. I can do more useful work in the meantime: inspect current @expo/ui universal components types for BottomSheet/Picker/RNHostView to inform implementation plan. Also maybe check if fonts exist. Let's read those .d.ts quickly.

**Tool: shell**

**Input:**
```json
{
  "command": "$files = @('node_modules/@expo/ui/build/universal/BottomSheet/index.d.ts','node_modules/@expo/ui/build/universal/Picker/index.d.ts','node_modules/@expo/ui/build/universal/RNHostView/index.d.ts','node_modules/@expo/ui/build/universal/Button/index.d.ts','node_modules/@expo/ui/build/universal/Switch/index.d.ts'); foreach ($f in $files) { Write-Output \"FILE: $f\"; if (Test-Path $f) { Get-Content $f | Select-Object -First 60 } }"
}
```

FILE: node_modules/@expo/ui/build/universal/BottomSheet/index.d.ts
import type { BottomSheetProps } from './types';
/**
 * A modal sheet that slides up from the bottom of the screen.
 */
export declare function BottomSheet({ children, isPresented, onDismiss, showDragIndicator, snapPoints, testID, contentPadding, containerColor, }: BottomSheetProps): import("react").JSX.Element;
export * from './types';
FILE: node_modules/@expo/ui/build/universal/Picker/index.d.ts
import { Picker as PickerBase } from './Picker';
import type { PickerItemProps, PickerItemValue } from './types';
declare const Picker: typeof PickerBase & {
    Item: <T extends PickerItemValue>(props: PickerItemProps<T>) => null;
};
export { Picker };
export * from './types';
FILE: node_modules/@expo/ui/build/universal/RNHostView/index.d.ts
import type { RNHostViewProps } from './types';
/**
 * Hosts React Native views inside Jetpack Compose or SwiftUI views.
 */
export declare function RNHostView({ children, style, onAppear, onDisappear, hidden, testID, matchContents, onLayout, }: RNHostViewProps): import("react").JSX.Element;
export * from './types';
FILE: node_modules/@expo/ui/build/universal/Button/index.d.ts
import type { ButtonProps } from './types';
/**
 * A pressable button that supports multiple visual variants.
 */
export declare function Button({ children, label, onPress, variant, style, onAppear, onDisappear, disabled, hidden, testID, }: ButtonProps): import("react").JSX.Element;
export * from './types';
FILE: node_modules/@expo/ui/build/universal/Switch/index.d.ts
import type { SwitchProps } from './types';
/**
 * A toggle control that switches between on and off states.
 */
export declare function Switch({ value, onValueChange, label, disabled, testID }: SwitchProps): import("react").JSX.Element;
export * from './types';


**Tool: shell**

**Input:**
```json
{
  "command": "Get-ChildItem .agents/skills -Directory | Select-Object -ExpandProperty Name"
}
```

eas-app-stores
eas-hosting
eas-observe
eas-simulator
eas-update
eas-update-insights
eas-workflows
expo-animation
expo-app-clip
expo-brownfield
expo-data-fetching
expo-design-system
expo-dev-client
expo-dom
expo-examples
expo-mascot
expo-migrate-module
expo-module
expo-native-ui
expo-overview
expo-project-structure
expo-router
expo-ui
expo-upgrade
expo-web-to-native
vercel-react-native-skills


---

## Assistant

_Thinking:_

Notably expo-design-system skill exists — could be useful. Not invoked by user, but relevant for creating design system plan. We could load it, but user tagged specific skills. It's okay to load optional skill if task matches. This task is exactly designing a design system plan, but Plan mode; skill may offer guidance and instructions on file conventions. Let's load expo-design-system and maybe expo-router for NativeTabs? User did not ask to code. But design-system skill likely useful. Also expo-data-fetching for states is relevant. Let's load design-system.

**Tool: skill**

**Input:**
```json
{
  "id": "expo-design-system"
}
```

<skill_content name="expo-design-system">
# Skill: expo-design-system

# Expo Design Systems

Make every screen in an app draw from one visual source of truth: a token theme and a small set of reusable components. This skill defines where tokens live, what they cover, how reusable components are shaped, and when a repeated view earns promotion into the system.

Sibling skills own the layers around this one:

- `expo-native-ui` - platform styling rules (HIG, semantic colors, controls, shadows syntax). Follow it for **what values look native**; follow this skill for **where values live and how they're reused**.
- `expo-project-structure` - folder skeleton for new apps.

For Tailwind projects, keep tokens in `global.css` as CSS variables and follow the styling library's own setup guidance. The scales and naming in this skill still apply; only the storage format changes.

## References

Consult these resources as needed:

```
references/
  audit.md        Audit an existing app for design-system drift: grep checks,
                  scoring rubric, incremental adoption plan, and templates for
                  documenting or extending components
  native-slop.md  The 20 named anti-pattern tells of AI-generated apps (The Web
                  Modal, Everything's a Card, ...) with grep checks for the greppable ones
```

## Adopt Before You Build

In an app that already has screens, the first move is detection, not construction. Before writing any token file:

1. **Look for a declared system.** Check `package.json` for a styling library - NativeWind/Tailwind, Tamagui, Restyle, Unistyles, styled-components. Then look for a token file: `theme.ts`, `src/theme/`, `constants/theme.ts`, or `constants/Colors.ts` (the create-expo-app default).
2. **If one exists, it is the source of truth.** Extend it in its own idiom - its names, its scale, its storage format. Audit drift against that system, not against the examples below.
3. **If only de facto values exist** - the same greys and paddings repeated across screens, no theme file - there is no system yet. Those values are the input to the scales, not the authority: derive tokens from the most frequent ones, snapped to the 4-point grid (`references/audit.md` §5).
4. **Never introduce a second system beside an existing one.** A fresh `src/theme/` next to a Tamagui config is design-system drift, not adoption.

Only when nothing exists do the defaults below apply as written.

## The Theme

In an app without an existing system, all design tokens live under `src/theme/`. In a project without a `src/` folder (the default `create-expo-app` template has `app/`, `components/`, and `constants/` at the root), use the equivalent top-level location - typically `theme/` or the existing `constants/` - and keep the same file layout. Start small and split by token class as it grows:

```
src/theme/
  colors.ts       # see expo-native-ui "Colors" for the palette pattern
  spacing.ts
  typography.ts
  radius.ts
  shadows.ts
  motion.ts
  index.ts        # re-exports everything: import { spacing, type } from "@/theme"
```

A brand-new app can begin with a single `src/theme.ts` holding all of the objects below, then promote it to the folder form once any one class needs its own file (same promotion rule as components). Either way there is exactly **one** theme entry point - never two competing token files.

Rules that make a theme worth having:

- **Every repeated visual value is a token.** A literal that appears twice belongs in the theme.
- **Components import tokens; screens import components.** A screen file that imports `spacing` for layout padding is fine; a screen file redefining a button color is drift.
- **Never hardcode** hex colors, font sizes, or spacing multiples outside `src/theme/`. One-off values that are genuinely local (an icon's 17px optical nudge) may stay inline - with a comment saying why.

### Colors

Build the palette from platform semantic colors: `Color` from `expo-router` wrapped in `Platform.select`, centralized in `theme/colors.ts`. Semantic colors resolve on-device and adapt to light/dark automatically - prefer them for backgrounds, labels, and separators. (`expo-native-ui` "Colors" covers the full palette and rationale; the minimal version is:)

```tsx
// theme/colors.ts
import { Platform } from "react-native";
import { Color } from "expo-router";

export const colors = {
  label: Platform.select({
    ios: Color.ios.label,
    android: Color.android.dynamic.onSurface,
    default: "#000000",
  })!,
  secondaryLabel: Platform.select({
    ios: Color.ios.secondaryLabel,
    android: Color.android.dynamic.onSurfaceVariant,
    default: "#3c3c43",
  })!,
  separator: Platform.select({
    ios: Color.ios.separator,
    android: Color.android.dynamic.outlineVariant,
    default: "#c6c6c8",
  })!,
  systemBackground: Platform.select({
    ios: Color.ios.systemBackground,
    android: Color.android.dynamic.surface,
    default: "#ffffff",
  })!,
  systemBlue: Platform.select({
    ios: Color.ios.systemBlue,
    android: Color.android.dynamic.primary,
    default: "#007aff",
  })!,
  // Deliberately fixed: text on a tinted (accent) surface stays white in both modes.
  onTint: "#ffffff",
};
```

Add brand colors as explicit light/dark pairs only when the brand requires values the platform doesn't provide:

```tsx
// theme/colors.ts (brand additions)
import { useColorScheme } from "react-native";

const brandPalette = {
  light: { accent: "#5B21B6", accentContrast: "#FFFFFF" },
  dark: { accent: "#A78BFA", accentContrast: "#1E1B4B" },
} as const;

export function useBrandColors() {
  const scheme = useColorScheme();
  return brandPalette[scheme === "dark" ? "dark" : "light"];
}
```

Keep the brand set tiny (accent, accentContrast, maybe a tint per feature). Everything else stays semantic.

**Static-safe vs hook-only.** The two patterns above have different reach - keep the boundary explicit:

- Semantic/platform colors (`colors` above) are **static-safe**: they resolve on-device, so plain token files like `theme/typography.ts` can import them at module scope.
- Brand light/dark pairs are **hook-only**: `useBrandColors()` reads the color scheme at render time, so brand colors can only be applied inside components. A static token file cannot call the hook.
- Never mix the two in one file. If a static style (a `type` ramp step, a `variants` object) needs the brand accent, either apply the brand color in the component at render time, or wrap the pair in a static dynamic color (`DynamicColorIOS` on iOS) so it becomes static-safe.

### Spacing

One scale, based on a 4-point grid. Name steps by size, not by use:

```tsx
// theme/spacing.ts
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;
```

- Use `gap` with spacing tokens for layout rhythm (`expo-native-ui` prefers gap over margin).
- Screen edge padding is `spacing.md` unless the design says otherwise - pick one and keep it.
- If a layout needs a value between steps, use the nearest step. The grid is the point.
- If the same in-between multiple of 4 keeps recurring (12 and 20 are common), add it to the scale as a named step instead of scattering literals. The audit whitelist must then include it too.

### Typography

Define named text styles, not raw font sizes. Mirror the platform ramp (Apple text styles) so sizes feel native:

```tsx
// theme/typography.ts
import { TextStyle } from "react-native";
import { colors } from "./colors";

export const type = {
  largeTitle: { fontSize: 34, fontWeight: "700", color: colors.label },
  title: { fontSize: 22, fontWeight: "600", color: colors.label },
  headline: { fontSize: 17, fontWeight: "600", color: colors.label },
  body: { fontSize: 17, fontWeight: "400", color: colors.label },
  subhead: { fontSize: 15, fontWeight: "400", color: colors.secondaryLabel },
  caption: { fontSize: 12, fontWeight: "400", color: colors.secondaryLabel },
} as const satisfies Record<string, TextStyle>;
```

If the project bundles static font files (one file per weight, loaded with `expo-font` or the config plugin), set weight via `fontFamily` names instead and omit `fontWeight` - otherwise iOS synthesizes the weight or falls back to the system font:

```tsx
headline: { fontSize: 17, fontFamily: "SFProRounded-Semibold", color: colors.label },
```

Expose them through one component so screens never touch `fontSize`:

```tsx
// components/themed-text.tsx
import { Text, TextProps } from "react-native";
import { type } from "@/theme";

export function ThemedText({
  variant = "body",
  style,
  ...props
}: TextProps & { variant?: keyof typeof type }) {
  return <Text style={[type[variant], style]} {...props} />;
}
```

Screen titles still come from the navigation stack header (`expo-native-ui` rule), so `largeTitle` is mostly for non-stack contexts.

**Dynamic Type.** Text scales with the user's system text-size setting (`allowFontScaling` is on by default). Use padding or `minHeight` around text so rows can grow, and check large accessibility text sizes. Let labels wrap or reflow before considering a per-element `maxFontSizeMultiplier` for constrained chrome; dense rows alone are not a reason to cap readable text. Never disable scaling app-wide with `allowFontScaling={false}`.

### Radius

```tsx
// theme/radius.ts
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999, // capsules
} as const;
```

Pair every non-capsule radius with `borderCurve: "continuous"` (per `expo-native-ui`).

### Shadows

Shadows are `boxShadow` strings (never legacy shadow/elevation props - see `expo-native-ui`). Two or three elevation levels are enough:

```tsx
// theme/shadows.ts
export const shadows = {
  card: "0 1px 2px rgba(0, 0, 0, 0.05)",
  raised: "0 4px 12px rgba(0, 0, 0, 0.10)",
  overlay: "0 8px 24px rgba(0, 0, 0, 0.18)",
} as const;
```

### Motion

Durations and shared spring/easing configs, so animations across the app feel related:

```tsx
// theme/motion.ts
export const motion = {
  fast: 150, // state feedback: press, toggle
  base: 250, // element transitions: enter/exit
  slow: 400, // large surfaces: sheets, screens
} as const;
```

Reanimated caveat: don't pass `Color`/`PlatformColor` token values into Reanimated styles - use static colors there (see `expo-native-ui`).

## Reusable Components

The theme controls values; components control structure. Shared primitives live in `src/components/` (see `expo-project-structure`).

### The component contract

Every design-system primitive defines, explicitly:

- **Variants** - visual intent: `primary`, `secondary`, `ghost`, `destructive`. Add a variant only when a real screen needs it.
- **Sizes** - `sm`, `md`, `lg`. Default `md`. Sizes map to spacing/typography tokens, never to fresh numbers.
- **States** - default, **pressed** (not hover - this is touch), disabled, loading. Handle pressed with a `Pressable` style function; never leave a tappable element without pressed feedback.
- **Style override** - accept a `style` prop and merge it **last**, so callers can adjust layout (margins, flex) without forking the component. Callers may override layout, not identity - a caller changing a button's colors is a signal the variant set is missing something.
- **Accessibility** - custom interactive primitives expose their role and disabled/busy/selected state as applicable. Text children can supply the label; icon-only controls and buttons that replace text with a spinner need an explicit label that remains available while loading. Verify labels on native controls too.

```tsx
// components/button.tsx
import { Pressable, ActivityIndicator, ViewStyle, StyleProp } from "react-native";
import { colors, spacing, radius } from "@/theme";
import { ThemedText } from "./themed-text";

const variants = {
  primary: { backgroundColor: colors.systemBlue, color: colors.onTint },
  secondary: { backgroundColor: colors.separator, color: colors.label },
} as const;

const sizes = {
  sm: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  md: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
} as const;

export function Button({
  variant = "primary",
  size = "md",
  title,
  loading,
  disabled,
  style,
  onPress,
}: {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  title: string;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: variants[variant].backgroundColor,
          borderRadius: radius.md,
          borderCurve: "continuous",
          alignItems: "center",
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
          ...sizes[size],
        },
        style, // caller overrides merge last
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variants[variant].color as string} />
      ) : (
        <ThemedText variant="headline" style={{ color: variants[variant].color }}>
          {title}
        </ThemedText>
      )}
    </Pressable>
  );
}
```

### Composition over configuration

When a component's props start describing *content* (`leftIcon`, `subtitle`, `footerText`, `badgeCount`), stop adding props and accept `children` instead. A `Card` that renders `children` with token padding outlives any `Card` with twelve content props. Reserve props for the contract above: variant, size, state, style.

### When to extract - and when not to

Promote a view into `src/components/` when **all** of these hold:

1. It appears (or is about to appear) in **two or more screens**. Until then it stays colocated in `screens/<name>/` (see `expo-project-structure`).
2. It has a **nameable role** ("Card", "EmptyState", "Badge") - not "the thing on the profile screen".
3. Its API is **smaller than its implementation**. If the props would just re-expose every internal style, it isn't a reusable component yet - it's a screen fragment.

Promotion path: inline JSX → component in `screens/<name>/` → `src/components/`. Move one step at a time, when the trigger fires - never speculatively. Wrong abstractions cost more than duplication; a second copy of a view is cheaper than a primitive with a bad API.

Do **not** wrap platform components that already carry the design language (`Switch`, `DateTimePicker`, stack headers, `@expo/ui` views) just to route them through the system. Native styling *is* the design system for those.

## Where Decisions Live

| Decision | Lives in | Example |
|---|---|---|
| A visual value used anywhere twice | `src/theme/` | brand accent, spacing step |
| Structure + variants of a reused element | `src/components/` | Button, Card, EmptyState |
| One screen's private composition | `screens/<name>/` | profile header layout |
| One-off local adjustment | inline, with a comment | optical nudge on an icon |
| Screen titles, top-level chrome | navigation stack options | header title, large title |

## Self-Critique Pass

After building or changing a screen, screenshot it and check it against these principles (from [Expo's design-principles guide](https://expo.dev/blog/how-to-apply-professional-design-principles-in-ai-app-development)). Each one maps to a system fix, not a local tweak:

- **Hierarchy / contrast** - is the most important element obviously first? Fix with `type` ramp steps, not ad-hoc font sizes.
- **Proximity / white space** - do related items sit closer than unrelated ones? Fix with `gap` + spacing tokens.
- **Repetition / unity** - do all corners, shadows, and accents match? If not, a value escaped the theme - move it in.
- **Alignment** - do edges share axes? Fix with consistent screen edge padding.

Recheck the rendered result after fixing a value; moving it into the theme does not itself fix the layout. If the same defect recurs across screens, fix the shared token or component. Also run the primary-task and content checks in `expo-native-ui`'s Behavior section; screenshots alone cannot verify interaction.

## Named Failures: Native Slop

Use these names to recognize common mistakes when building and reviewing:

- **The Web Modal** - a custom centered dialog used for composing or picking. Prefer a native sheet (`formSheet`, `@expo/ui` BottomSheet) or menu; native confirmation alerts remain appropriate for consequential actions.
- **Everything's a Card** - every row and section in its own white rounded shadowed box. Use grouped lists; group with background and hairlines, not borders.
- **Emoji Iconography** - 🔥 ⚙️ ✨ as tab or button icons. SF Symbols on iOS, Material icons on Android.
- **The Purple-Gradient Hero** - a decorative gradient intro pushing the task below the fold. Lead task screens with useful content; retain a hero when it serves the requested experience.
- **The Spinner Blink** - a full-screen spinner between every state, or "No items yet" flashing during the first load. Every screen has four states (see `expo-data-fetching`).

Treat visual tells as review prompts, not blanket bans on cards, fonts, or branding. Fix the observable problem and respect the user's brief and existing design system. The full list of 20 and candidate grep checks are in `./references/native-slop.md`; use them to explain the problem and replacement when reviewing a screen.

## Auditing an Existing App

To measure drift in an app that already has screens - hardcoded hex values, arbitrary spacing, inconsistent component APIs - follow `./references/audit.md`. It contains grep-based checks, a scoring rubric, an incremental adoption order for fixing a drifted app, and templates for documenting existing components and proposing new ones.

## Submitting Feedback
If this skill has an error, or misleading or outdated information, tell the user and offer to report it to Expo. A report is optional, and the user decides. Do not send a report before the user agrees.
The `feedback` command of the agent CLI sends a report. Its `--help` lists the categories (`skills` with the subject "expo-design-system", `agent-cli` for a problem with the agent CLI, `evals` when an agent repeatedly fails at an Expo task) and the data that a report sends. Show the user the message, and tell the user that the report also carries project and environment details. If you cannot ask the user, put the command with your message in your final summary, so the user can send it. Do not include secrets or personal data.

Base directory for this skill: D:\_Development\hesabak\.agents\skills\expo-design-system
Relative paths in this skill (e.g., scripts/, reference/) are relative to this base directory.
Note: file list is sampled.

<skill_files>
<file>D:\_Development\hesabak\.agents\skills\expo-design-system\agents\openai.yaml</file>
<file>D:\_Development\hesabak\.agents\skills\expo-design-system\references\audit.md</file>
<file>D:\_Development\hesabak\.agents\skills\expo-design-system\references\native-slop.md</file>
</skill_files>
</skill_content>

---

## Assistant

_Thinking:_

This is useful; native-slop list could inform anti-patterns. Let's read native-slop.md to reference named anti-patterns and audit.md maybe.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\.agents\\skills\\expo-design-system\\references\\native-slop.md"
}
```

Read file D:\_Development\hesabak\.agents\skills\expo-design-system\references\native-slop.md, lines 1-74
1: # Native Slop: Named Anti-Pattern Tells
2: 
3: Recurring mistakes in generated React Native apps, with names, observable tells, and preferred replacements. Use these as review prompts: explain what harms the task, readability, or platform behavior. A card, font, gradient, or onboarding flow is not a defect by itself; respect the user's brief and existing design system. Interaction failures such as obscured inputs or false-empty states still need fixing.
4: 
5: ## The 20 tells
6: 
7: | # | Name | The tell (observable) | Native instead |
8: |---|---|---|---|
9: | 1 | **The Web Modal** | A custom centered dialog for picking or composing that ignores keyboard space and platform dismissal | Native sheet (`presentation: 'formSheet'`, `@expo/ui` BottomSheet) or anchored menu; use native alerts for consequential confirmations |
10: | 2 | **The X-Button Sheet** | A sheet closed only by an "X" in the top corner - no grab handle, no swipe-to-dismiss | Native sheet with detents; drag down to dismiss; Cancel/Done in the header where the platform puts them |
11: | 3 | **Emoji Iconography** | 🔥 ⚙️ ✨ ❤️ as tab icons, buttons, or empty-state art | SF Symbols on iOS, Material icons on Android - one icon family per platform (see `expo-native-ui`) |
12: | 4 | **The Purple-Gradient Hero** | A decorative gradient intro pushes useful content and the primary task below the fold | Lead task screens with useful content under a navigation title; keep a hero when it serves the requested experience |
13: | 5 | **The Floating Pill Tab Bar** | A custom rounded, inset, drop-shadowed tab bar hovering above the home indicator | The platform tab bar (`NativeTabs`) with system-managed placement, materials, and behaviors |
14: | 6 | **Inter Everywhere** | An arbitrary downloaded font replaces the app's typography, with missing weights or poor readability | System type (SF / Roboto) by default; preserve brand typography when requested and verify weights, readability, and scaling |
15: | 7 | **Everything's a Card** | Every list row and section wrapped in its own white rounded shadowed card; cards nested inside cards | Grouped lists (`@expo/ui` List, iOS inset-grouped, Material sections); grouping via background + hairlines, not boxes |
16: | 8 | **Shadowboxing** | Heavy drop shadows (opacity ≥ 0.15, radius ≥ 10) doing hierarchy's job on white-on-white surfaces | 2-3 tokened elevation levels; hierarchy from the type ramp and grouping. iOS is a low-shadow platform |
17: | 9 | **Wireframe Borders** | A 1px gray `borderWidth` outlining every container - usually Tailwind's `#E5E7EB` from web muscle memory | Spacing and surface contrast; hairlines only as list separators (`StyleSheet.hairlineWidth`, semantic separator color) |
18: | 10 | **alert() Confirmation** | Alerts interrupt routine undoable actions, report success, or replace field validation | Native confirmation alert for uncommon irreversible actions; undo for routine reversible ones. Field errors stay inline; success updates the UI |
19: | 11 | **The Hand-Rolled Header** | `headerShown: false` plus a `<Text>` title and custom back button - losing large-title collapse, back-swipe, and scroll-to-top | Stack header options. The navigation bar is configured, never rebuilt |
20: | 12 | **16-Everything** | The same 16px padding on every axis at every level; section gaps equal row gaps, so proximity carries no meaning | The spacing scale with distinct steps: row gap < group gap < section gap |
21: | 13 | **The Squish Reflex** | `scale: 0.96` press feedback on *every* touchable - including full-width list rows - or `TouchableOpacity`'s washed-out flash | Rows highlight (background change); buttons scale slightly or dim; `Pressable` with per-role feedback. Never `TouchableOpacity` |
22: | 14 | **The Grand Entrance** | Staggered `FadeInDown.delay(i * 100)` on every list and screen, replaying on every visit | Entrance animation only for rare/first-time moments (`expo-animation`'s frequency gate); routine screens just appear |
23: | 15 | **The Onboarding Carousel** | Generic promotional slides delay the first useful screen without collecting required setup or teaching necessary concepts | Start with useful content and contextual guidance; retain onboarding that serves required setup or the user's brief |
24: | 16 | **Cross-Platform Costume** | One platform wearing the other's uniform: a FAB or ripple in an iOS-idiom app; iOS back-chevrons, large titles, or iOS-styled switches on Android | Each platform gets its own HIG's idiom - or a deliberate, documented platform-neutral treatment |
25: | 17 | **Safe-Area Collision** | Content under the notch/Dynamic Island or home indicator - or hand-patched with `marginTop: 50` | Headers/tab bars handle it; otherwise `contentInsetAdjustmentBehavior="automatic"` or safe-area-context insets |
26: | 18 | **Dark-Mode Amnesia** | Hardcoded `#fff` / `#000` / gray hexes; the app breaks - or half-breaks - the moment the OS theme flips | Semantic colors (`Color.ios.*` / `Color.android.dynamic.*`) through the theme; brand colors as declared light/dark pairs |
27: | 19 | **The Spinner Blink** | A full-screen centered `ActivityIndicator` between every state, or "No items yet" flashing while the first fetch resolves | Four-state screens (see `expo-data-fetching`): loading ≠ empty, keep stale content while revalidating, `RefreshControl`, skeletons for slow initial loads with a known layout |
28: | 20 | **Keyboard Blindness** | The focused input or the submit button disappears behind the keyboard; buttons above a keyboard need two taps | `react-native-keyboard-controller` tracks the real keyboard frame (`expo-animation` keyboard recipe); `keyboardShouldPersistTaps="handled"` for forms/search, `"always"` when unhandled taps must also keep the keyboard open |
29: 
30: For confirmation choices, follow [Apple’s alert guidance](https://developer.apple.com/design/human-interface-guidelines/alerts): uncommon irreversible actions warrant confirmation; routine undoable actions generally do not.
31: 
32: ## Grep the greppable tells
33: 
34: Same shell-variable convention as `audit.md` (set `$SRC` and `$THEME` first, run from the repo root). These searches find candidates, not verified defects. Two hit classes:
35: 
36: - **review-each** - legitimate uses exist; check each hit against the tell's description.
37: - **advisory** - hits only suggest the tell; confirm on a screenshot.
38: 
39: ```bash
40: # --- review-each ---
41: # Touchable* anywhere → #13 The Squish Reflex (Pressable only)
42: grep -rn 'TouchableOpacity\|TouchableHighlight\|TouchableWithoutFeedback' $SRC --include='*.tsx'
43: 
44: # fontFamily outside the theme → #6 Inter Everywhere (may reference a valid brand token)
45: grep -rn 'fontFamily:' $SRC --include='*.tsx' | grep -v "^$THEME/"
46: 
47: # RN <Modal> for picking/composing → #1 The Web Modal
48: grep -rn '<Modal' $SRC --include='*.tsx'
49: 
50: # Alert.alert → #10 alert() Confirmation
51: grep -rn 'Alert\.alert' $SRC --include='*.tsx'
52: 
53: # Gradient blocks in screens → #4 The Purple-Gradient Hero
54: grep -rn 'LinearGradient\|experimental_backgroundImage' $SRC --include='*.tsx'
55: 
56: # Rebuilt navigation chrome → #11 The Hand-Rolled Header
57: grep -rn 'headerShown:\s*false' $SRC --include='*.tsx'
58: 
59: # Custom tab bar chrome → #5 The Floating Pill Tab Bar
60: grep -rn 'tabBarStyle' $SRC --include='*.tsx'
61: 
62: # --- advisory ---
63: # Emoji as UI glyphs → #3 Emoji Iconography (content strings may contain emoji; glyph-as-icon is the tell)
64: # \x{FE0F} catches text-default emoji rendered emoji-style (⚙️ ❤️), which Emoji_Presentation alone misses
65: rg -n '[\p{Emoji_Presentation}\x{FE0F}]' $SRC -g '*.tsx'
66: ```
67: 
68: `audit.md` §1 finds related token candidates for #18 Dark-Mode Amnesia, #12 16-Everything, and #8 Shadowboxing. Token compliance does not prove readable dark mode, useful spacing hierarchy, or restrained shadows; inspect the rendered screen too.
69: 
70: Screenshot-only tells (no grep precise enough to trust): #2 X-Button Sheet, #7 Everything's a Card, #9 Wireframe Borders, #15 Onboarding Carousel, #16 Cross-Platform Costume, #17 Safe-Area Collision. Three more need a running app: #14 The Grand Entrance (re-enter a screen), #19 The Spinner Blink (watch the first load and a refetch), #20 Keyboard Blindness (keyboard open). Check them per `SKILL.md`'s Self-Critique Pass, #16 on both platforms.
71: 
72: ## Growing the list
73: 
74: A new tell earns its place only after the same failure appears repeatedly across generations - one model's one-off quirk stays out until it repeats. Keep the list near 20 entries: recognition degrades with length.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\.agents\\skills\\expo-design-system\\references\\audit.md"
}
```

Read file D:\_Development\hesabak\.agents\skills\expo-design-system\references\audit.md, lines 1-190
1: # Design System Audit
2: 
3: Measure how far an existing Expo app has drifted from a single visual source of truth, then document or extend components with a consistent template.
4: 
5: Run the audit **before** proposing changes. Report findings first; apply fixes only when asked.
6: 
7: ## 0. Locate the directories first
8: 
9: Do **not** assume a `src/` folder. The default `create-expo-app` template puts `app/`, `components/`, and `constants/` at the repo root, and running the checks below against a nonexistent `src/` returns zero hits - a false clean bill.
10: 
11: Before any grep, identify and record:
12: 
13: - **Source directories** - every directory holding app code (`src`, or e.g. `app components constants hooks`).
14: - **Theme location** - the token directory or file (`src/theme`, `theme`, `constants`, or a single `theme.ts`). If none exists yet, note that as the first finding.
15: - **The existing system, if any** - a styling library in `package.json` (NativeWind, Tamagui, Restyle, Unistyles, styled-components) per `SKILL.md` "Adopt Before You Build". Record which one. The checks below assume this skill's defaults - plain `StyleSheet`, `boxShadow` strings, one `src/theme` entry point. An app on a styling library fails several of them while being perfectly consistent in its own idiom. Audit such an app against its own system: its token names, its scale, its config file as the single entry point. Adapt or skip a check rather than reporting a false violation.
16: 
17: Substitute them into the shell variables below; every check uses them.
18: 
19: ```bash
20: SRC="app components constants"   # this project's source directories
21: THEME="constants"                # this project's theme directory (excluded from hits)
22: ```
23: 
24: ## 1. Token coverage checks
25: 
26: Run from the repo root. Each hit outside the theme directory is a candidate for tokenization - not automatically a violation (check for the "one-off, with a comment" exemption in `SKILL.md`).
27: 
28: ```bash
29: # Hardcoded hex colors outside the theme
30: grep -rEn '#[0-9a-fA-F]{3,8}\b' $SRC --include='*.tsx' --include='*.ts' | grep -v "^$THEME/"
31: 
32: # Raw fontSize (should come from the type ramp / ThemedText)
33: grep -rn 'fontSize:' $SRC --include='*.tsx' | grep -v "^$THEME/"
34: 
35: # Spacing values outside the named steps of the scale.
36: # The whitelist is the project's actual scale (here: the example scale from
37: # SKILL.md) - substitute the project's steps before running. Multiples of 4
38: # that are not named steps (12, 20, 40, ...) are flagged on purpose: the rule
39: # is "use the nearest step". If one keeps recurring, the fix is to add it to
40: # the scale and to this whitelist, not to ignore the hits.
41: grep -rEn '(padding|margin|gap)[A-Za-z]*:\s*[0-9]+' $SRC --include='*.tsx' \
42:   | grep -vE ':\s*(0|4|8|16|24|32|48)\b' | grep -v "^$THEME/"
43: 
44: # Raw borderRadius (should use radius tokens)
45: grep -rn 'borderRadius:' $SRC --include='*.tsx' | grep -v "^$THEME/"
46: 
47: # Legacy shadows (banned by expo-native-ui - must be boxShadow)
48: grep -rEn 'shadow(Color|Offset|Opacity|Radius)|elevation:' $SRC --include='*.tsx'
49: 
50: # Multiple theme entry points (there must be exactly one)
51: ls src/theme.ts src/theme/index.ts theme.ts theme/index.ts constants/theme.ts 2>/dev/null
52: 
53: # Candidate files with custom tappables but no explicit accessibility role/label (inspect each control; text or forwarded props may supply labels)
54: grep -rln '<Pressable' $SRC --include='*.tsx' | xargs grep -LE 'accessibility(Role|Label)'
55: ```
56: 
57: Then run the candidate checks in `native-slop.md`. Inspect the rendered result: token checks alone cannot establish readable dark mode, spacing hierarchy, or appropriate shadows.
58: 
59: For a Tailwind project, also check for values that bypass `global.css` variables: arbitrary-value classes like `p-[13px]` or `text-[#5B21B6]`.
60: 
61: ```bash
62: grep -rEn 'className="[^"]*\[[^"]*\]' $SRC --include='*.tsx'
63: ```
64: 
65: ## 2. Scoring
66: 
67: Turn raw hit counts into a comparable score so runs can be tracked over time:
68: 
69: ```bash
70: # Source lines of code (the denominator)
71: find $SRC -name '*.tsx' -o -name '*.ts' | xargs wc -l | tail -1
72: ```
73: 
74: For each category: **score = escapes per 100 source lines** (hits ÷ SLOC × 100, one decimal).
75: 
76: | Score per category | Reading |
77: |---|---|
78: | < 0.5 | Healthy - fix opportunistically |
79: | 0.5 - 2.0 | Drifting - schedule cleanup for the worst files |
80: | > 2.0 | Systemic - the token or component for this category is missing or unused; fix the system first (see §5) |
81: 
82: Report the per-category scores in the summary. The overall priority order falls out of the scores: the highest-scoring category is usually the first migration target.
83: 
84: ## 3. Component completeness
85: 
86: For each component in the shared components directory (`src/components/`, or `components/` in a root-level layout), check it against the contract in `SKILL.md`:
87: 
88: | Check | Pass condition |
89: |---|---|
90: | Variants | Visual intent is a `variant` prop, not boolean soup (`isPrimary`, `isGhost`) |
91: | Sizes | Sizes map to spacing/typography tokens |
92: | Pressed state | Tappable components give pressed feedback via a `Pressable` style function |
93: | Disabled / loading | Handled, and disabled blocks `onPress` |
94: | Style override | Accepts `style`, merged last |
95: | Accessibility | Role and applicable disabled/busy/selected state exposed; label survives loading and identifies icon-only controls; touch target ≥ 44pt (48dp Android) |
96: | Tokens only | No literals that duplicate a theme value |
97: 
98: ## 4. Report format
99: 
100: ```markdown
101: ## Design System Audit
102: 
103: ### Summary
104: Screens reviewed: [X] | Components reviewed: [X] | Issues: [X]
105: 
106: ### Token coverage
107: | Category | Tokens defined | Escapes found | Score (per 100 SLOC) | Worst offenders |
108: |---|---|---|---|---|
109: | Colors | [X] | [X] hardcoded hex | [X.X] | [files] |
110: | Spacing | [X] | [X] non-step values | [X.X] | [files] |
111: | Typography | [X] | [X] raw fontSize | [X.X] | [files] |
112: | Radius / shadows / motion | [X] | [X] | [X.X] | [files] |
113: 
114: ### Component completeness
115: | Component | Variants | States | Overrides | Tokens | Notes |
116: |---|---|---|---|---|---|
117: | Button | OK | missing pressed | OK | OK | ... |
118: 
119: ### Extraction candidates
120: Views repeated across ≥2 screens that are still colocated or duplicated:
121: 1. [view] - appears in [screens] - suggested name: [Component]
122: 
123: ### Priority actions
124: 1. [Highest-leverage fix - usually the most-duplicated escaped value]
125: 2. ...
126: ```
127: 
128: ## 5. Adopting incrementally
129: 
130: An app with dozens of escapes is migrated in order, never big-bang. A big-bang conversion produces one huge unreviewable diff and usually stalls half-done.
131: 
132: 1. **Create the tokens first.** Derive the scales from the values the audit found most often, snapped to the grid. A theme built from the app's real values gets adopted; an aspirational one gets bypassed.
133: 2. **Typography before spacing.** Convert raw `fontSize` to the `type` ramp + `ThemedText` first: it is the highest-visibility win and touches the fewest layout decisions. Then spacing, then colors, then radius/shadows.
134: 3. **Convert one worst-offender file completely** and use it as the reference pattern for the rest of the migration.
135: 4. **Then convert per-screen**, one screen per commit, using the audit greps scoped to that screen to verify it comes out clean.
136: 5. **Re-run the audit after each phase** and record the scores from §2 - they should fall monotonically.
137: 
138: ## 6. Documenting an existing component
139: 
140: ```markdown
141: ## Component: [Name]
142: 
143: [What it is and when to use it - one paragraph.]
144: 
145: ### Variants
146: | Variant | Use when |
147: |---|---|
148: | primary | The screen's single main action |
149: 
150: ### Props
151: | Prop | Type | Default | Notes |
152: |---|---|---|---|
153: 
154: ### States
155: default / pressed / disabled / loading - visual + behavior for each.
156: 
157: ### Accessibility
158: Role, touch target, screen reader label.
159: 
160: ### Do / Don't
161: | Do | Don't |
162: |---|---|
163: | [best practice] | [anti-pattern seen in this repo] |
164: ```
165: 
166: ## 7. Proposing a new component
167: 
168: Before designing a new primitive, prove the existing set can't cover it:
169: 
170: ```markdown
171: ## Proposed: [Name]
172: 
173: ### Problem
174: [The repeated need, and the ≥2 screens that have it.]
175: 
176: ### Why existing components aren't enough
177: | Closest component | What's shared | What's missing |
178: |---|---|---|
179: 
180: ### API
181: Props table (variant / size / state / style only - content via children).
182: 
183: ### Tokens used
184: Colors: [...] Spacing: [...] Typography: [...] Radius: [...]
185: 
186: ### Open questions
187: [Decisions that need a human, e.g. does this need a destructive variant?]
188: ```
189: 
190: If the "what's missing" column is empty for any row, extend that component's variants instead of adding a new one.

---

## Assistant

_Thinking:_

Very useful anti-pattern list. Now still waiting for subagents. Let me use time to audit current repo for design drift quickly? Since plan may cite current-state gaps:
- src/global.css tokens: dark primary `255 245 245` (pinkish white), no income/expense/transfer/over-budget semantic tokens, no radius tokens, success/warning exist.
- app-tabs uses Colors from constants/theme.ts (hardcoded light/dark black/white) separate from global.css tokens = two token sources. Indeed design drift: Colors in constants/theme.ts vs CSS vars in global.css. Need unify.
- gluestack-ui-provider likely config theme. Let's read gluestack provider and root CSS. Also check tab icons existing only home/explore. Current AppTabs labels set selected color only; probably fails AA? Not critical.

Let me run a quick grep for hardcoded colors and key issues, and read gluestack provider.

**Tool: shell**

**Input:**
```json
{
  "command": "Get-Content src/components/ui/gluestack-ui-provider/index.tsx | Select-Object -First 120"
}
```

import React, { useEffect } from 'react';
import { View, ViewProps , Appearance, ColorSchemeName } from 'react-native';
import { OverlayProvider } from '@gluestack-ui/core/overlay/creator';
import { ToastProvider } from '@gluestack-ui/core/toast/creator';

export type ModeType = 'light' | 'dark' | 'system';

export function GluestackUIProvider({
  mode = 'system',
  ...props
}: {
  mode?: ModeType;
  children?: React.ReactNode;
  style?: ViewProps['style'];
}) {
  useEffect(() => {
    Appearance.setColorScheme(mode as ColorSchemeName);
  }, [mode]);

  return (
    <View
      style={[
        { flex: 1, height: '100%', width: '100%' },
        props.style,
      ]}
    >
      <OverlayProvider>
        <ToastProvider>{props.children}</ToastProvider>
      </OverlayProvider>
    </View>
  );
}


**Tool: grep**

**Input:**
```json
{
  "limit": 60,
  "path": "D:\\_Development\\hesabak\\src",
  "pattern": "#[0-9a-fA-F]{3,8}\\b"
}
```

Found 14 matches
D:\_Development\hesabak\src\constants\theme.ts:
  Line 12:     text: '#000000',

  Line 13:     background: '#ffffff',

  Line 14:     backgroundElement: '#F0F0F3',

  Line 15:     backgroundSelected: '#E0E1E6',

  Line 16:     textSecondary: '#60646C',

  Line 19:     text: '#ffffff',

  Line 20:     background: '#000000',

  Line 21:     backgroundElement: '#212225',

  Line 22:     backgroundSelected: '#2E3135',

  Line 23:     textSecondary: '#B0B4BA',


D:\_Development\hesabak\src\components\animated-icon.module.css:
  Line 2:   background-image: linear-gradient(180deg, #3c9ffe, #0274df);


D:\_Development\hesabak\src\components\animated-icon.tsx:
  Line 136:     experimental_backgroundImage: `linear-gradient(180deg, #3C9FFE, #0274DF)`,

  Line 143:     backgroundColor: '#208AEF',


D:\_Development\hesabak\src\components\themed-text.tsx:
  Line 50:     color: '#3c87f7',


**Tool: grep**

**Input:**
```json
{
  "limit": 100,
  "path": "D:\\_Development\\hesabak\\src",
  "pattern": "fontSize:|shadow(Color|Offset|Opacity|Radius)|elevation:|TouchableOpacity|<Modal|Alert\\.alert"
}
```

Found 8 matches
D:\_Development\hesabak\src\components\themed-text.tsx:
  Line 19:     fontSize: 14,

  Line 24:     fontSize: 14,

  Line 29:     fontSize: 16,

  Line 34:     fontSize: 48,

  Line 39:     fontSize: 32,

  Line 45:     fontSize: 14,

  Line 49:     fontSize: 14,

  Line 55:     fontSize: 12,


---

## Assistant

_Thinking:_

Current components mostly clean, but two theme sources: `src/constants/theme.ts` (starter ThemedText/ThemedView) and `src/global.css` (gluestack/NativeWind tokens) + animated splash with hardcoded blue gradient (`#3C9FFE → #0274DF`, `#208AEF`, splash `#208AEF`), which is Expo template branding. Plan should replace with Hesabak brand and unified tokens.

Could wait for subagent reports now. Let me think about the final plan structure while they finish. Since I cannot call sleep, maybe do one more useful read: DESIGN relevant references? Maybe check Expo Router NativeTabs docs via local skill expo-router reference for tabs and headers; the plan will recommend native stack headers vs current headerShown false. The skill is loaded? Not yet; user didn't invoke expo-router, but AGENTS mentions it. Let me read `.agents/skills/expo-router` SKILL.md and maybe its reference for tabs/headers to ensure native header approach.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\.agents\\skills\\expo-router\\SKILL.md"
}
```

Read file D:\_Development\hesabak\.agents\skills\expo-router\SKILL.md, lines 1-235
1: ---
2: name: expo-router
3: description: Navigation and routing for Expo Router. Covers file-based routes, groups and dynamic routes, folder organization, Link with previews and context menus, native Stack, page titles, modals and form sheets, NativeTabs, headers and toolbars, and header search bars.
4: license: MIT
5: ---
6: 
7: # Expo Router Navigation
8: 
9: Navigation and routing for Expo Router apps. For screen styling, colors, controls, media, and visual effects, use the `expo-native-ui` skill; for motion and gestures, use `expo-animation`.
10: 
11: ## References
12: 
13: Consult these resources as needed:
14: 
15: ```
16: references/
17:   route-structure.md     Route conventions, dynamic routes, groups, folder organization
18:   tabs.md                NativeTabs, migration from JS tabs, iOS 26 features
19:   toolbar-and-headers.md Stack headers and toolbar buttons, menus, search (iOS only)
20:   form-sheet.md          Form sheets in expo-router: configuration, footers and background interaction.
21:   search.md              Search bar with headers, useSearch hook, filtering patterns
22:   zoom-transitions.md    Apple Zoom: fluid zoom transitions with Link.AppleZoom (iOS 18+)
23: ```
24: 
25: ## Code Style
26: 
27: - Always use kebab-case for file names, e.g. `comment-card.tsx`
28: - Always remove old route files when moving or restructuring navigation
29: - Never use special characters in file names
30: - Configure tsconfig.json with path aliases, and prefer aliases over relative imports for refactors.
31: 
32: ## Routes
33: 
34: See `./references/route-structure.md` for detailed route conventions.
35: 
36: - Routes belong in the `app` directory.
37: - Never co-locate components, types, or utilities in the app directory. This is an anti-pattern.
38: - Ensure the app always has a route that matches "/", it may be inside a group route.
39: 
40: ## Library Preferences
41: 
42: - `Color` from `expo-router` for native semantic colors, not raw `PlatformColor` (type-safe, auto-adapts to light/dark). See `expo-native-ui` for the full color palette pattern.
43: - In SDK 56+, never import from `@react-navigation/*` directly — use `expo-router/react-navigation` instead (covers `@react-navigation/native`, `/core`, `/elements`, `/routers`)
44: 
45: ## Behavior
46: 
47: - Prefer `Stack.SearchBar` to add a search bar to a screen
48: 
49: # Navigation
50: 
51: ## Link
52: 
53: Use `<Link href="/path" />` from 'expo-router' for navigation between routes.
54: 
55: ```tsx
56: import { Link } from 'expo-router';
57: 
58: // Basic link
59: <Link href="/path" />
60: 
61: // Wrapping custom components
62: <Link href="/path" asChild>
63:   <Pressable>...</Pressable>
64: </Link>
65: ```
66: 
67: Whenever possible, include a `<Link.Preview>` to follow iOS conventions. Add context menus and previews frequently to enhance navigation.
68: 
69: ## Stack
70: 
71: - ALWAYS use `_layout.tsx` files to define stacks
72: - Use Stack from 'expo-router/stack' for native navigation stacks
73: 
74: ### Page Title
75: 
76: Set the page title with `Stack.Title`:
77: 
78: ```tsx
79: <Stack.Title>Home</Stack.Title>
80: ```
81: 
82: ## Context Menus
83: 
84: Add long press context menus to Link components:
85: 
86: ```tsx
87: import { Link } from "expo-router";
88: 
89: <Link href="/settings" asChild>
90:   <Link.Trigger>
91:     <Pressable>
92:       <Card />
93:     </Pressable>
94:   </Link.Trigger>
95:   <Link.Menu>
96:     <Link.MenuAction
97:       title="Share"
98:       icon="square.and.arrow.up"
99:       onPress={handleSharePress}
100:     />
101:     <Link.MenuAction
102:       title="Block"
103:       icon="nosign"
104:       destructive
105:       onPress={handleBlockPress}
106:     />
107:     <Link.Menu title="More" icon="ellipsis">
108:       <Link.MenuAction title="Copy" icon="doc.on.doc" onPress={() => {}} />
109:       <Link.MenuAction
110:         title="Delete"
111:         icon="trash"
112:         destructive
113:         onPress={() => {}}
114:       />
115:     </Link.Menu>
116:   </Link.Menu>
117: </Link>;
118: ```
119: 
120: ## Link Previews
121: 
122: Use link previews frequently to enhance navigation:
123: 
124: ```tsx
125: <Link href="/settings">
126:   <Link.Trigger>
127:     <Pressable>
128:       <Card />
129:     </Pressable>
130:   </Link.Trigger>
131:   <Link.Preview />
132: </Link>
133: ```
134: 
135: Link preview can be used with context menus.
136: 
137: ## Modal
138: 
139: Present a screen as a modal:
140: 
141: ```tsx
142: <Stack.Screen name="modal" options={{ presentation: "modal" }} />
143: ```
144: 
145: Prefer this to building a custom modal component.
146: 
147: ## Sheet
148: 
149: Present a screen as a dynamic form sheet:
150: 
151: ```tsx
152: <Stack.Screen
153:   name="sheet"
154:   options={{
155:     presentation: "formSheet",
156:     sheetGrabberVisible: true,
157:     sheetAllowedDetents: [0.5, 1.0],
158:     contentStyle: { backgroundColor: "transparent" },
159:   }}
160: />
161: ```
162: 
163: - Using `contentStyle: { backgroundColor: "transparent" }` makes the background liquid glass on iOS 26+.
164: 
165: ## Common route structure
166: 
167: A standard app layout with tabs and stacks inside each tab:
168: 
169: ```
170: app/
171:   _layout.tsx — <NativeTabs />
172:   (index,search)/
173:     _layout.tsx — <Stack />
174:     index.tsx — Main list
175:     search.tsx — Search view
176: ```
177: 
178: ```tsx
179: // app/_layout.tsx
180: import { NativeTabs } from "expo-router/unstable-native-tabs";
181: import { ThemeProvider, DarkTheme, DefaultTheme } from "expo-router/react-navigation";
182: import { useColorScheme } from "react-native";
183: 
184: export default function Layout() {
185:   const colorScheme = useColorScheme();
186:   return (
187:     <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
188:       <NativeTabs>
189:         <NativeTabs.Trigger name="(index)">
190:           <NativeTabs.Trigger.Icon sf="list.dash" md="list" />
191:           <NativeTabs.Trigger.Label>Items</NativeTabs.Trigger.Label>
192:         </NativeTabs.Trigger>
193:         <NativeTabs.Trigger name="(search)" role="search" />
194:       </NativeTabs>
195:     </ThemeProvider>
196:   );
197: }
198: ```
199: 
200: Create a shared group route so both tabs can push common screens:
201: 
202: ```tsx
203: // app/(index,search)/_layout.tsx
204: import { Stack } from "expo-router/stack";
205: import { colors } from "@/theme/colors";
206: 
207: export default function Layout({ segment }) {
208:   const screen = segment.match(/\((.*)\)/)?.[1]!;
209:   const titles: Record<string, string> = { index: "Items", search: "Search" };
210: 
211:   return (
212:     <Stack
213:       screenOptions={{
214:         headerTransparent: true,
215:         headerShadowVisible: false,
216:         headerLargeTitleShadowVisible: false,
217:         headerLargeStyle: { backgroundColor: "transparent" },
218:         headerTitleStyle: { color: colors.label },
219:         headerLargeTitleEnabled: true,
220:         headerBlurEffect: "none",
221:         headerBackButtonDisplayMode: "minimal",
222:       }}
223:     >
224:       <Stack.Screen name={screen} options={{ title: titles[screen] }} />
225:       <Stack.Screen name="i/[id]" options={{ headerLargeTitleEnabled: false }} />
226:     </Stack>
227:   );
228: }
229: ```
230: 
231: `headerLargeTitleEnabled` is the SDK 56+ option name; older SDKs use `headerLargeTitle`, which is deprecated upstream.
232: 
233: ## Submitting Feedback
234: If this skill has an error, or misleading or outdated information, tell the user and offer to report it to Expo. A report is optional, and the user decides. Do not send a report before the user agrees.
235: The `feedback` command of the agent CLI sends a report. Its `--help` lists the categories (`skills` with the subject "expo-router", `agent-cli` for a problem with the agent CLI, `evals` when an agent repeatedly fails at an Expo task) and the data that a report sends. Show the user the message, and tell the user that the report also carries project and environment details. If you cannot ask the user, put the command with your message in your final summary, so the user can send it. Do not include secrets or personal data.

**Tool: glob**

**Input:**
```json
{
  "pattern": ".agents/skills/expo-router/references/*"
}
```

No files found

---

## Assistant

_Thinking:_

Skill references not present? Maybe paths differ. The SKILL mentions relative references but glob found none. Fine.

Note NativeTabs supports `sf`/`md` icon props directly (SF Symbols on iOS + Material icon on Android) — good alternative to PNG tab icons required by sticker specs. Existing home.png is Expo template icon; spec 00 says PNG tab icon assets. But AAA quality might use native SF Symbols/Material icons via `NativeTabs.Trigger.Icon sf="..." md="..."` as the expo-router skill shows. That's better than 4 new PNG sets and fits expo-native-ui "expo-symbols for SF Symbols; on Android every icon needs a Material source". This is an important plan recommendation: use native tabs icons (`sf` + `md`) instead of maintaining three raster density sets, update spec 00/D39k accordingly. Need to verify SDK 58 NativeTabs API supports `sf` and `md` on Icon. In the skill yes (`<NativeTabs.Trigger.Icon sf="list.dash" md="list" />`). Local package installed version check is possible: grep types in node_modules/expo-router for `sf?` and `md?` on Icon props. Let's verify.

**Tool: shell**

**Input:**
```json
{
  "command": "Get-ChildItem node_modules/expo-router/build/native-tabs -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Name; Get-ChildItem node_modules/expo-router -Recurse -Filter \"*.d.ts\" | Select-String -Pattern \"md\\?:|sf\\?:\" | Select-Object -First 12 Path,LineNumber,Line | Format-List"
}
```

common
utils
appearance.android.d.ts
appearance.android.js
appearance.android.js.map
appearance.d.ts
appearance.ios.d.ts
appearance.ios.js
appearance.ios.js.map
appearance.js
appearance.js.map
hooks.d.ts
hooks.js
hooks.js.map
index.d.ts
index.js
index.js.map
NativeBottomTabsNavigator.d.ts
NativeBottomTabsNavigator.js
NativeBottomTabsNavigator.js.map
NativeBottomTabsRouter.d.ts
NativeBottomTabsRouter.js
NativeBottomTabsRouter.js.map
NativeTabs.d.ts
NativeTabs.js
NativeTabs.js.map
NativeTabsView.android.d.ts
NativeTabsView.android.js
NativeTabsView.android.js.map
NativeTabsView.d.ts
NativeTabsView.ios.d.ts
NativeTabsView.ios.js
NativeTabsView.ios.js.map
NativeTabsView.js
NativeTabsView.js.map
NativeTabsView.shared.d.ts
NativeTabsView.shared.js
NativeTabsView.shared.js.map
NativeTabsView.web.d.ts
NativeTabsView.web.js
NativeTabsView.web.js.map
NativeTabTrigger.d.ts
NativeTabTrigger.js
NativeTabTrigger.js.map
types.d.ts
types.js
types.js.map


Path       : D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\NativeTabsView.shared.d.ts
LineNumber : 94
Line       :         sf?: import("sf-symbols-typescript").SFSymbol;

Path       : D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\NativeTabsView.shared.d.ts
LineNumber : 103
Line       :         sf?: import("sf-symbols-typescript").SFSymbol;

Path       : D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\types.d.ts
LineNumber : 211
Line       :     sf?: SFSymbol;

Path       : D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\common\elements.d.ts
LineNumber : 73
Line       :     sf?: SFSymbol | {

Path       : D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\utils\icon.d.ts
LineNumber : 9
Line       :     sf?: SFSymbol;

Path       : D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\utils\icon.d.ts
LineNumber : 18
Line       :     sf?: SFSymbol;





---

## Assistant

_Thinking:_

Check `md` support in android types.

**Tool: shell**

**Input:**
```json
{
  "command": "Get-Content node_modules/expo-router/build/native-tabs/common/elements.d.ts | Select-Object -Skip 55 -First 55; Get-Content node_modules/expo-router/build/native-tabs/NativeTabsView.shared.d.ts | Select-Object -Skip 80 -First 40"
}
```

     *
     * The value can be provided in two ways:
     * - As a string with the SF Symbol name
     * - As an object specifying the default and selected states
     *
     * @example
     * ```tsx
     * <Icon sf="magnifyingglass" />
     * ```
     *
     * @example
     * ```tsx
     * <Icon sf={{ default: "house", selected: "house.fill" }} />
     * ```
     *
     * @platform iOS
     */
    sf?: SFSymbol | {
        default?: SFSymbol;
        selected: SFSymbol;
    };
}
export interface XcassetIcon {
    /**
     * The name of the iOS asset catalog image to use as an icon.
     *
     * Xcassets provide automatic multi-resolution (@1x/@2x/@3x), dark mode variants,
     * and device-specific images via `[UIImage imageNamed:]`. Both image sets and
     * symbol sets are supported.
     *
     * > **Note:** The rendering mode comes from the asset's **Render As** setting in the
     * > asset catalog, not from the `renderingMode` prop. Set it to **Template Image** for
     * > the icon to be tinted with `iconColor` and `selectedIconColor`.
     *
     * The value can be provided in two ways:
     * - As a string with the asset catalog image name
     * - As an object specifying the default and selected states
     *
     * @example
     * ```tsx
     * <Icon xcasset="custom-icon" />
     * ```
     *
     * @example
     * ```tsx
     * <Icon xcasset={{ default: "home-outline", selected: "home-filled" }} />
     * ```
     *
     * @platform iOS
     */
    xcasset?: string | {
        default?: string;
        selected: string;
    };
}
        specialEffects?: {
            repeatedTabSelection?: {
                popToRoot?: boolean | undefined;
                scrollToTop?: boolean | undefined;
            } | undefined;
        } | undefined | undefined;
        tabBarItemTestID?: string | undefined | undefined;
        tabBarItemAccessibilityLabel?: string | undefined | undefined;
        onDidAppear?: import("react-native-screens").TabsScreenEventHandler<import("react-native-screens/lib/typescript/components/tabs/screen").EmptyObject> | undefined;
        onDidDisappear?: import("react-native-screens").TabsScreenEventHandler<import("react-native-screens/lib/typescript/components/tabs/screen").EmptyObject> | undefined;
    };
    screenKey: string;
    icon: {
        sf?: import("sf-symbols-typescript").SFSymbol;
        xcasset?: string;
        drawable?: string;
        renderingMode?: import("./types").IconRenderingMode;
    } | {
        src?: import("react-native").ImageSourcePropType;
        renderingMode?: import("./types").IconRenderingMode;
    } | undefined;
    selectedIcon: {
        sf?: import("sf-symbols-typescript").SFSymbol;
        xcasset?: string;
        drawable?: string;
        renderingMode?: import("./types").IconRenderingMode;
    } | {
        src?: import("react-native").ImageSourcePropType;
        renderingMode?: import("./types").IconRenderingMode;
    } | undefined;
};
export declare function ScreenContent({ options, contentRenderer, }: {
    options: NativeTabOptions;
    contentRenderer: () => React.ReactNode;
}): React.JSX.Element;


---

## Assistant

_Thinking:_

Yes drawable (Android) + sf (iOS) native icons. Good.

Now waiting on subagents. Any results? Not yet. I can think more about the design plan and token proposal myself, so when reports come I can merge.

Current product: "Hesabak" حسابک. Iranian personal finance. Users: salaried/self-employed in Iran, Persian speakers, Toman, Jalali, offline, privacy. AAA quality mobile design for 2026.

Design direction options:
A) "Calm ledger / editorial warmth": warm off-white paper background (#FAF8F5), ink text, deep teal/emerald brand (#0F766E or #0B6E5F), terracotta/coral accent for highlights, income green / expense coral-red, rounded surfaces, big confident numerals. Distinctive from generic blue fintech and from monochrome shadcn. Persian-first typography with Vazirmatn. Warm and human, trustworthy; avoids cliché purple gradient. Dark mode: deep green-black (#0C1210) with warm white. Brand color could be "Nastaliq-ish"? Hmm.

B) "Modern trust / fintech classic": indigo/blue (#2563EB) on cool neutrals—generic, not distinctive. Avoid.

C) "Persian tile / saffron & turquoise": turquoise (#0E7C86) + saffron accent (#D97706), inspired by Persian architecture. Risk of feeling touristy if overdone; use subtle. Turquoise/teal is common in Iranian design; warm saffron accent adds warmth. Could be refined: "Persian modern" with deep emerald-teal primary and warm apricot/terracotta accent, sand neutrals. Let's wait for UI Designer's proposal.

Key flows to specify:
1. Onboarding (4 steps ≤ 60s → first expense). Each step single decision, progress "Step 1 of 4" with seg bar; language selection in native names; calendar with sample formatted date; currency explanation; profile+account in one form. Since direction restart issue at language step: if device is English default en and user picks fa, direction would need flip — during onboarding, asking restart at step 1 is awkward. Could instead offer Persian labels in current direction until onboarding completion, then restart prompt before entering app? Spec 02 says selecting language in onboarding may show restart prompt; we can refine in plan: defer direction restart to onboarding completion ("Restart to apply Persian layout" as final step) OR allow layoutdirection to be LTR with Persian text until relaunch. Need careful: A Persian user on an English phone chooses فارسی step 1 → layout still LTR (rows reversed) for steps 2–4? Persian content in LTR layout is bad RTL experience. But native forceRTL requires reload, which resets JS state? Draft persisted so after reload resume at step 1 or 2. Could implement: on choosing a language that flips direction, persist draft & language then reload app (expo-updates reloadAsync not installed) — on restart app resumes onboarding step 2 in RTL. That's a clean solution vs prompt; but requires expo-updates or `DevSettings.reload`? In production RN can use `Updates.reloadAsync` only. Without expo-updates, can't programmatically restart. Spec says restart prompt with Later. So plan should keep spec behavior, but UX recommendation: make the language step's direction flip happen at step boundary with a clear explanation ("The app will restart to apply right-to-left layout") and handle resume; if expo-updates is approved. That could amend decision. Or simpler: keep prompt as spec. Flag as UX risk/recommendation needing decision.

Wait: The user wants a plan for UI/UX design; I should avoid diving into every technical nuance but provide actionable design direction. Include phase plan and risks.

2. Home dashboard: spec 08 fixed 9 sections top-to-bottom. Design challenge: 9 stacked sections is long; need visual hierarchy so first screen answers "how much do I have?" + key period numbers. Design plan:
- Top navigation: large title greeting ("سلام، علی" / good afternoon?) with avatar/settings? Home tab header; maybe no title? Use `Stack.Title` with large title "خانه" and greeting in hero card. Since NativeTabs root layout currently headerShown false at root stack and tabs each render own header. Spec 00 says tab root screens render their own header/title respecting safe areas. But expo-native-ui says always use a navigation stack title instead of custom text. So recommend nested Stack per tab or shared Stack with headers; use native headers with large titles on iOS and TopAppBar on Android? Expo Router NativeTabs can nest Stack per tab; or a root stack plus each tab's own Stack? The spec excludes nested tab stacks ("Nested tab stacks" out of scope) which conflicts with native headers for each tab and pushes detail routes at root. Current root Stack hides headers. We can plan a single root Stack with header shown on detail screens and headerShown false only for tabs; tab screens render their own title via `Stack.Screen`? Hidden root stack can't show per-tab titles easily; tab screens can use `Stack.Screen options` from inside? In Expo Router, a route inside `(tabs)` can set options for the nearest layout? If only parent Stack, setting options on a screen might work via `<Stack.Screen options={{ title, headerShown: true }} />` inside screen? Usually yes but NativeTabs hides header? Hmm. Alternative per spec modifications. Don't over-index on implementation; recommend native headers/large titles where possible and avoid hand-rolled headers per anti-pattern #11, flag spec 00 "nested tab stacks out of scope" needs revisiting (or shared root stack with per-screen header config). This is a real design-system conflict worth noting.
- Quick add: spec says visible button/FAB; quick-add actions Expense/Income/Transfer; FAB on dashboard and per-tab add buttons. Tab bar is native. On iOS, FAB not idiomatic (Cross-Platform Costume). Recommendation: avoid a Material-style FAB on iOS. Options: a) primary "Add" pill button in Home header trailing (iOS) / extended FAB (Android); b) persistent center "+" tab; c) bottom action bar. Need consistency across platforms. For AAA: use a prominent primary action button in the Home balance card ("Add expense" split button?) plus header + on lists (Expenses/Incomes) and platform-idiomatic: iOS toolbar "+" button (SF `plus`), Android FAB on list screens. Home quick add as a "Quick add" pill row under hero? Let's think: user's #1 job is recording expense fast. The fastest is persistent "+" in tab bar, but native tab bars don't support center FAB. Header "+" on iOS is standard; Android FAB. Could have primary floating extended FAB only on Android and header button on iOS, with a global quick-add sheet opened. Both open the same bottom sheet with 3 big actions: Expense / Income / Transfer, then form sheet. However spec 08's AC-8 says quick add offers Expense/Income/Transfer; it doesn't require FAB specifically (layout notes mention visible button/FAB). So plan: platform-adaptive quick-add trigger: iOS header `+` toolbar button on Home/Expenses/Incomes; Android extended FAB; both open native bottom sheet chooser → add-transaction sheet with amount autofocus + keypad. Consider one-tap default: maybe long-press or primary action "Add expense" on Expenses tab goes straight to expense form, while secondary choices via menu. That reduces transactions to 2 taps: tap "+" (or Add expense button) → keypad autofocus. On Home, maybe "Add expense" primary in hero; a long-press opens chooser. AAA detail.
- Dashboard section grouping: hero balance+accounts; period switcher & totals; budget cards; due soon; debts; last 5. Use surface hierarchy: hero card contrasted (brand tint), rest on canvas/grouped sections, not everything a card (Everything's a Card anti-pattern). Use compact rows with hairlines for accounts, transactions, dues. Horizontal account cards? Spec says rows/chips; at 200% font scale vertical rows safest. Could use horizontal snap row for accounts with balance; accessible? Spec 08 allows "horizontal chips or compact rows; must stay readable at 200% font scale (wrap to vertical rows when needed)". Simpler AAA: a vertical grouped list of active accounts inside hero card or beneath, with type icons. If many accounts, show top 3 + "All accounts". But AC-1 insists exact sections order; we can group hero total + accounts together. Period totals: segmented Day/Week/Month + 3 figures; net emphasized; income green with arrow-up, expense red/rose with arrow-down. Avoid colour-only.
- Budget cards: compact progress rows, not nested cards. Use "spent of limit" with remaining; color plus label/icon (ok, at limit, over). Progress bar thick rounded 8px, track on surface, overspend marker + label.
- Due in next 7 days: timeline-like list, date chip start side, title, amount, Mark paid button prominent but not noisy; overdue badge with day count text; group overdue/today/upcoming. Swipe action? Keep visible Mark paid. Mark paid bottom sheet: summary of bill, amount editable, settlement date, account fixed row, category, note collapsed; confirm "Mark paid" primary; success gives toast/snackbar with undo? Spec says deleting reverts; undo would be nice but adds scope. Could show brief confirmation toast with "View transaction" — not undo. AAA would add undo for destructive delete? Deletion confirm is specified. Keep within scope.
- Debts summary: two rows owed by me / owed to me, each linking.
- Last 5 transactions: grouped list rows with category icon badge, title/category + account/note secondary, amount end-aligned tabular, signed with +/-; tap opens detail; See all link goes to "matching tab" ambiguous for mixed types; maybe a dedicated transactions "See all" not in scope. Spec says "See all goes to matching tab (expense/income lists)". Mixed list includes salary etc. Could link to Expenses tab? Hmm. Could keep as spec.

3. Transactions list (Expenses/Incomes): native large title; period switcher with prev/next arrows and a label "This month" or day/week/month; filter button opens sheet; sections grouped by day with sticky headers showing day + total (spend/income), transaction rows; due items section at top for Expenses (payable) and Incomes (receivable); jobs entry & upcoming salary hints in Incomes; empty states with action. Add triggers platform adaptive. Search? Not in scope. Filters by account/category/period in scope. Filter chips summary bar.

4. Add/Edit transaction form: native form sheet (formSheet on iOS, full-screen/modal sheet on Android) with grabber; large amount-first field auto-focused with numeric keypad; currency suffix "تومان" muted; quick amount chips? Not in scope? Not data; could be helpful but adds complexity; maybe skip to keep AAA minimalism. Type switch (segmented) at top when opened via quick add. Account + category rows open selection sheet/picker; category chips grid is faster: frequent categories as horizontal chips or grid; optional category. Date row opens calendar-aware date picker sheet using 3 @expo/ui wheel pickers (year/month/day) + "Today" shortcut; default today. Note optional; "More details" or inline. Save button in sheet footer, sticky above keyboard; keyboard handling via keyboard-controller; after save, dismiss and show brief toast/snackbar with updated balance? Ensure keyboard not obscured. Validation inline. For Transfer: from/to account selectors with swap button (mirrored for RTL? swap icon), same amount/date/note. Adjustment: signed amount with +/- segment.
- Delete in edit: destructive row at bottom or menu; confirmation native alert with consequences text; not undo.

5. Budgets: list grouped by period; add/edit sheet; budget form; progress.

6. Recurring screens: index, detail, form, mark-paid sheet.

7. Jobs screens.

8. Accounts/categories: settings-embedded lists; account detail hero balance + history; category management with icon/color presets (need consistent icon set: SF Symbols + Material Symbols mapping or using `expo-symbols` SymbolView with name mapping as existing app does `{ ios: 'house', android: 'home', web: '...' }`? expo-symbols SymbolView supports android material names? Existing code uses name={{ ios: 'arrow.up.right.square', android: 'link', web: 'link' }}. So icon wrapper can use SF Symbols iOS and Material icon names Android. Could use curated category icon set (e.g., 24 icons) mapped to SF Symbols/Material. Great.)

9. Analysis: native header; Week/Month segmented; summary KPI row for period (income/expense/net); trend chart card: grouped bars or lines for 6 periods, income/expense legend with tokens, zero baseline, y-axis compact labels; horizontal category breakdown bars with icon/name/amount/% and progress; textual accessibility summary. Tabular numerals. RTL considerations: bars should progress from start (right in RTL) to left? Charts reading direction in RTL: time axis typically progresses right-to-left in RTL? In Persian charts, dual conventions; safer to keep time left-to-right? Spec says chart-kit stays LTR internally; container respects screen direction; reverse data if needed. Design recommendation: keep time axis chronological start at the right for RTL (reading order) or keep LTR? Many Persian financial apps mirror. Needs testing with users; propose start-at-start-side (right in RTL) with current period at left, since reading order. Bars/categories: bars grow from start (right in RTL). Provide textual list as canonical. Use consistent colors: income = positive green/teal, expense = coral/rose, not red alert for normal spending? Expense color can be warm coral; over-budget red distinct with icon. Ensure color-blind distinguishability: income vs expense differ also by bar pattern/labels/legend (labels direct). 
- Chart lib is fixed by decision D28 (`react-native-chart-kit@7`); note RTL may need data reverse. Keep.

10. Settings: grouped native-like list sections using @expo/ui List? Profile row with avatar initial + name edit sheet; Appearance section inline controls: theme segmented (System/Light/Dark) with icons? Font size (Small/Medium/Large) sample preview; Language; Currency display Toman/Rial. Security: App lock switch with explanation. Data: Accounts, Categories, Budgets, Recurring, Export rows w/ chevrons. About: version + privacy line. Use grouped-list visual (not cards): section labels uppercase? No uppercase for Persian; section headings muted; rows with icon badges; separators inset start; press highlight. App lock screen: brand mark, "Hesabak is locked", explanation, Unlock primary, no balances behind; use blur/opaque background. Not colors only.

11. Onboarding flows already noted.

12. Export sheet: two options with descriptions + note "Amounts are in Toman"; progress; errors.

Design system:
- Tokens single source of truth. Current split: global.css CSS vars + constants/theme.ts hardcoded starter colors + gluestack provider; recommendation: CSS vars in global.css as canonical color/typography/radius tokens; constants/theme.ts re-exports semantic values or removed; set `Colors` from token map for RN APIs (tab bar, navigation theme, status bar) using hex values kept in TS module mirroring CSS? Two sources is drift. Better: Tailwind CSS v4 @theme generates utilities; JS needs colors for native tab/stack headers/navigation theme/symbol tint. Could define raw hex in `src/theme/tokens.ts` and mirror into global.css via CSS variables? NativeWind doesn't import TS constants into CSS. Options: keep hex values in `src/global.css` as source for className; and `src/constants/theme.ts` imports/parses? Can't read CSS at runtime. Use both with a test asserting parity (token contract test), or use CSS variables for className and JS values from TS as source with CSS vars manually mirrored + parity test. The plan can specify one canonical palette file (`src/theme/palette.ts`) plus global.css mirror and a unit test verifying sync (or a script generating CSS tokens), avoiding drift. Simpler: define CSS variables in global.css as design-token source for styles; define `themeColors` TS for native APIs with a test comparing against tokens.json. Best: single JSON/TS tokens file compiled into CSS? Tailwind v4 supports @theme; NativeWind 5 uses CSS. Introducing build script maybe overkill. For plan: state canonical tokens live in `src/global.css` for utility classes; a small `src/theme/native-colors.ts` lists the subset needed by native APIs (navigation theme, NativeTabs tint, status bar, chart props, SymbolView tint) and a unit test asserts they match CSS var values. Also extend `src/constants/theme.ts` or replace it with re-export to avoid 3 places. Hmm; plan-level.

- Current dark `--primary: 255 245 245` pinkish, light `--primary: 23 23 23`; no separate brand, income, expense, transfer, over-budget colors; missing `--color-success` used? Need all semantic tokens: background, surface, surface-raised/elevated, field, muted, border/hairline, text, text-muted, text-subtle/inverse, primary, primary-pressed, on-primary, primary-soft, income, income-soft, expense, expense-soft, transfer, transfer-soft, warning, warning-soft, danger, danger-soft, budget-safe/limit/over, focus ring, chart-1..chart-6. Maybe brand accent secondary (apricot/saffron). Contrast verified.

- Typography: Vazirmatn (variable font maybe Vazirmatn[wght].ttf? RN supports variable fonts? SDK 58 / RN 0.88; variable fonts support depends; safer static weights: Regular 400, Medium 500, SemiBold 600, Bold 700). Sizes: custom type ramp with Dynamic Type and app font scale multiplier. Tabular numerals feature: Vazirmatn may not have `tnum` OpenType; React Native `fontVariant: ['tabular-nums']` works with fonts that support; for Persian digits maybe not. Could use fixed-width alignment for amounts? Note to verify; fallback: right/end alignment and consistent formatting; avoid monospace font for Persian. For numeric fields, use Vazirmatn digits with locale digits. Important: Persian typography line-height 1.7-1.8 for body; no letter spacing; no uppercase in fa. Type roles: display (balance 34–40), titleLarge (28?), title (22), headline (17 semibold), body (16), callout (15), subhead (14), footnote/caption (13), micro (12, only overline/tab). Never below 13 for essential text. With OS 200% and app large 1.15, minimum height rows expand. Avoid `numberOfLines` on amounts; use `adjustsFontSizeToFit`? That disables scaling; instead allow wrap/compact format. Compact formatting for large amounts (e.g., ۱۲٫۵ میلیون تومان) in tight contexts like charts, but full amounts in primary displays? Finance app accuracy: show exact amounts in accessible label; maybe hero balance uses full grouped digits and auto-shrinks? Better wrap or use compact only charts/axis. 

- Spacing: 4pt grid: 4, 8, 12, 16, 20, 24, 32, 48, 64; screen gutter 16 (compact) / 20; section gap 24–32; card padding 16 or 20; row min-height 56 with 44 hit targets; spacing rules distinct: row gap 4–8, group gap 12, section gap 28. Radius: cards 20, sheets 28 top, inputs/buttons 14, chips/capsules full, icon tile 12/continuous. Use `borderCurve: 'continuous'`. Shadows: iOS low elevation, Android tonal surfaces; use boxShadow tokens; avoid `shadow*`/elevation legacy per skill.

- Shape/surfaces: grouped list pattern; cards only for hero balance, budget progress, chart containers maybe; avoid everything a card. Hairline separators.

- Motion: Reanimated 4.7; durations: fast 120–150ms press/toggle, base 200–250ms content, sheet native; springs for budget bars maybe damping; chart initial reveal once only? Spec says reduced motion off/static no auto animation. Prefer minimal: amount change crossfade/slide? Use opacity/translate small; nothing essential. Haptics: expo-haptics not installed currently; skill mentions expo-haptics conditional iOS. Need install `expo-haptics` if we want: light impact on keypad/segment change, success notification on save/mark paid, warning on delete confirm? "expo-haptics" not in package.json. Plan proposes adding via expo install; conditionally on iOS (skill says use conditionally on iOS); Android uses built-in haptics via Pressable `android_ripple`? Actually can call expo-haptics on both or Android's performHaptics. Keep light. Include reduce-motion and haptics toggle? Not in specs; haptics minor.
- Icons: SF Symbols on iOS, Material Symbols (Android) via a single `AppIcon` wrapper mapping names; no emoji; category icon presets use this mapping. NativeTabs use `sf`/`drawable` pairs (or PNG assets? plan recommends native icons). expo-symbols installed. Need update D39k/spec 00 to not need PNG sets. On Android expo-symbols supports material icons? The existing code passes `name={{ ios: ..., android: ..., web: ... }}` so yes. Full icon mapping file.

- Illustrations: no heavy illustration budget. Empty states with simple symbolic glyph in soft circle + 1 sentence + action. App icon/splash: template defaults currently; need branded icon/splash eventually? Roadmap says out of scope for v1, but AAA quality includes app icon. Plan might recommend a lightweight wordmark/monogram "ح" or "حسابک" mark, splash with brand background (replace blue Expo #208AEF + animated gradient). Mark as optional/phase 3. Since UI/UX quality includes first impression. Mention replacing starter splash/animated icon as part of brand foundation (small effort).

- Content/tone: fa/en voice: plain, respectful, warm, concise; no jargon ("دفتر" internal doesn't appear; use "حساب‌ها", "هزینه‌ها", "درآمدها"); Persian friendly imperative; avoid formality mismatch: pick "شما" or neutral? Existing auth uses "شما" ("گذرواژه شما", "نامی بنویسید"). Choose consistent polite "شما" with friendly verbs; English sentence case, no exclamation marks; no financial shaming; budget over = neutral fact + action, not red alarm shaming. Provide tone examples. Numbers: Persian digits in fa, Toman label muted; Rial display label changes. Dates: relative today/yesterday + canonical calendar; Jalali month names. Use Persian decimal separator for hours (۲.۵ ساعت? Persian decimal separator is ٫ maybe). Keep formatters.

- Currency display: amount + unit; de-emphasize unit; negative with minus sign + label "منفی"/icon? In RTL negative sign placement tricky; Intl handles. For large numbers use compact only axis.
- Bidi rules: mixed Persian text + Latin numbers/brand name: isolate; avoid Latin digits in fa; RTL icon mirroring; chevrons mirrored; chart ordering; input numeric keyboards show Latin digits on some keyboards but formatter accepts both; Persian keys. `I18nManager` restart flow.

Accessibility beyond spec: AA contrast, roles, labels, 44/48, dynamic type 200% + app large, reduce motion, VoiceOver/TalkBack; charts textual alt; form state announcements; error message live regions. Also color blindness simulation check, RTL mirror check. Need explicit acceptance gates.

Benchmarking: wait for subagent reports for sources & specific app examples.

Implementation phases aligned with roadmap:
- Phase 0 Design foundations (before feature/appearance): tokens, typography/Vazirmatn, icons wrapper, primitives (Text, Button, Input, Card/Surface, ListRow, SectionHeader, Badge/Chip, SegmentedControl, Sheet wrapper, EmptyState/ErrorState/Skeleton, Snackbar/Toast, ProgressBar, AmountText, DateLabel), native headers/tabs scaffolding, brand splash; update global.css, remove starter components/colors, add design QA tooling (contrast/token lint, screenshot harness?). 
- Then apply per feature branch as roadmap: appearance → finance-core (accounts/categories) → onboarding → transactions → jobs → recurring → budgets → dashboard → analysis → settings/export → a11y/e2e.
- Since roadmap order has appearance/feature work starting soon, design foundation is prerequisite; propose new step 0.5 `feature/design-foundation` before `feature/appearance`.
- Component library: extend gluestack-ui existing primitives or build own? The repo has gluestack UI components generated (button/input/text/card) using NativeWind; AGENTS skill says prefer @expo/ui for sheets, pickers, switches, lists. Decision: branded primitives built with NativeWind + Pressable (Button, Input, Card/Surface, ListRow, SegmentedControl, Badge, ProgressBar, AmountText, Section, EmptyState) because need full brand + RTL + 200% control. Use @expo/ui native controls only where native interaction matters: BottomSheet (with RNHostView wrapping RN form content), Picker (date picker year/month/day), Switch (settings toggles), possibly Menu for overflow actions; use native date picker approach. Hmm @expo/ui switch labels/layout might be hard to style inside grouped rows; could use Switch inside RNHostView or custom RN Switch? expo-ui skill says "Toggle → Switch from @expo/ui". So plan use it. But @expo/ui universal Switch renders native SwiftUI toggle inside Host; embedding in custom row requires `Host` per row or a `Host` with RN content; uncertain. Flag as design-system spike/gate: validate @expo/ui BottomSheet/Switch/Picker inside lists with RTL, dark, font scaling, accessibility; fallback to RN primitives if blocking (document). Native sheets via Expo Router `presentation: 'formSheet'` might be better than BottomSheet for full forms; @expo/ui BottomSheet good for chooser/menus and mark-paid quick sheets. Actually expo-router skill says prefer Stack modal/formSheet over custom modal; with native form sheet, keyboard handling & accessibility built in. Design plan can specify: form routes (add/edit transaction, budget, rule, job) use native form sheet presentation (`presentation: 'formSheet'` / modal on Android) as routes, not custom modals; simple action choosers & mark-paid use `@expo/ui` BottomSheet / native alert; settings toggles use Switch. This aligns with anti-pattern #1 Web Modal and #2 X-Button Sheet. Add "no custom centered dialogs; native Alert only for destructive confirmations".
- Charts: chart-kit styling wrapper; no need @expo/ui.
- Testing/design QA: Storybook? Not installed; avoid adding heavy tooling. Could use a dev-only "Design gallery" route? That adds route; maybe not needed. Use Jest + RNTL role tests + manual device matrix + screenshots for PR. Could add `expo-router` preview route behind __DEV__? Might conflict with routing. Simpler: design QA checklist + automated contrast unit tests for token pairs + token parity test + a11y label lint. Maestro flows. Maybe "visual regression via screenshots" not set up; no Playwright web. Could recommend adding a `scripts/check-contrast.mjs` or unit test (pure functions) ensuring WCAG ratios; no new runtime deps.
- Usability tests: 5 tasks with 5 participants (2 Persian, 3 English?), metrics: time to first expense < 60s, taps, errors, SUS/SEQ. Tasks: onboarding + record expense; find total for month & top category; mark a bill paid; add transfer and confirm totals unchanged; switch to Rial and check display; find budget status; export. Success criteria.

Open decisions to ask user:
1. Visual direction: I should present recommendation or ask. Options: "Warm modern ledger" (emerald/teal + warm sand/terracotta), "Cool fintech trust" (deep blue/ink), "Neutral minimal" (ink + one accent). After research, I can recommend one. Better ask with UI Designer's evidence. The question tool is suitable; but maybe present plan with recommended direction and ask for approval of key choices. Since plan mode, asking 2–3 concrete questions is good.
2. Scope of plan implementation: design foundation as new branch before appearance? And whether to amend existing spec decisions (D22 dashboard order? Quick add FAB → platform adaptive; D39k PNG icons → native icons; D28 charts stay). User may want plan only.
3. Haptics dependency and expo-updates for RTL restart? Those are minor.

Wait for subagent results before deciding. Meanwhile, maybe check `docs/DEVELOPMENT_PIPELINE.md` for planning doc expectations? Since I'm in Plan mode, no plan files. Let's read quickly to match conventions.

**Tool: read**

**Input:**
```json
{
  "path": "D:\\_Development\\hesabak\\docs\\DEVELOPMENT_PIPELINE.md"
}
```

Read file D:\_Development\hesabak\docs\DEVELOPMENT_PIPELINE.md, lines 1-277
1: # Development Pipeline
2: 
3: The single source of truth for how work moves through this repo. Every agent and
4: human follows the same four phases and stops at the same gates.
5: 
6: **Project:** `hesabak` — Expo SDK 58 / React Native 0.88 / React 19.3 / NativeWind 5 / gluestack-ui.
7: **Package manager:** `pnpm`. Never `npm install`, never `yarn`.
8: **Architecture:** feature-based (see [`ARCHITECTURE.md`](./ARCHITECTURE.md)).
9: **Mock data:** typed fixtures behind a repository interface (see [`MOCK_DATA.md`](./MOCK_DATA.md)).
10: 
11: ---
12: 
13: ## Pipeline at a glance
14: 
15: ```
16:         ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
17:         │ 1 PLANNING   │──▶│ 2 CODING     │──▶│ 3 TESTING    │──▶│ 4 VALIDATION │
18:         │ spec + AC    │   │ feature/…    │   │ unit + E2E   │   │ gates + PR   │
19:         └──────────────┘   └──────────────┘   └──────────────┘   └──────┬───────┘
20:                ▲                                                         │
21:                └──────────────── feedback / reopen ◀────────────────────┘
22:                                                                          │
23:                                                                    merge → dev
24: ```
25: 
26: No phase may be skipped. A phase is "done" only when its **exit gate** passes.
27: Gates are pass/fail, not "mostly".
28: 
29: ---
30: 
31: ## Phase 1 — Planning
32: 
33: **Goal:** turn a request into a testable spec before any code exists.
34: 
35: **Owner:** planning agent (not yet created) with `design-ux-researcher` for flows
36: and `engineering-rapid-prototyper` for feasibility spikes.
37: 
38: **Inputs:** user request, existing feature docs, Expo/Context7 docs for any new library.
39: 
40: **Outputs** — product specs live in [`specs/`](./specs/) (one file per feature,
41: see [`ROADMAP.md`](./ROADMAP.md)); each `src/features/<feature>/README.md` links
42: its spec and records the final mock field list:
43: 
44: | Section | Required content |
45: | --- | --- |
46: | Scope | What is in, what is explicitly out |
47: | User stories | `As a <role> I want <action> so that <value>` |
48: | Acceptance criteria | Numbered `AC-1`, `AC-2`… each independently testable |
49: | Data model | Field list that the mock fixtures will expose |
50: | Mock fields | Every field the UI consumes, marked `required` / `nice-to-have` |
51: | Edge cases | Empty, loading, error, offline, long text, RTL, small screen |
52: | Security notes | Which `docs/security/*` files apply and why |
53: | Tasks | Ordered checklist, one commit per item |
54: | Branch | `feature/<slug>` |
55: 
56: **Rules**
57: 
58: 1. Read the current Expo docs for the SDK in `package.json` before proposing any API. Training data is stale by default.
59: 2. Never invent a backend contract. The mock defines the contract; the backend adapts to it.
60: 3. Every acceptance criterion must name how it will be verified: `unit`, `e2e`, or `manual`.
61: 4. If a requirement is ambiguous, ask. Do not encode a guess into the spec.
62: 
63: **Exit gate**
64: 
65: - [ ] Every AC is testable and numbered
66: - [ ] Mock field list complete, no "TBD" fields
67: - [ ] Edge cases listed
68: - [ ] Security docs selected
69: - [ ] Branch name chosen
70: - [ ] No open questions
71: 
72: ---
73: 
74: ## Phase 2 — Coding
75: 
76: **Goal:** a working feature in mock mode, on its own branch.
77: 
78: **Owner:** `design-ui-designer` for visual spec, `engineering-mobile-app-builder`
79: for implementation.
80: 
81: **Branch:** created from `dev`, never from `main`.
82: 
83: ```bash
84: git switch dev && git pull
85: git switch -c feature/<slug>
86: ```
87: 
88: **Order of work** (do not reorder — each step depends on the previous):
89: 
90: 1. `src/features/<feature>/types.ts` — domain model, no imports from UI.
91: 2. `src/features/<feature>/schemas/` — runtime validation at the boundary.
92: 3. `src/features/<feature>/mock/fixtures.ts` — typed against `types.ts`.
93: 4. `src/features/<feature>/api/<feature>-repository.ts` — interface only.
94: 5. `src/features/<feature>/mock/<feature>-repository.mock.ts` — implements the interface with latency and error modes.
95: 6. `src/features/<feature>/hooks/` — logic, no JSX.
96: 7. `src/features/<feature>/components/` — presentational, receives data via props.
97: 8. `src/features/<feature>/screens/` — composition.
98: 9. `src/app/**` — thin route files that re-export the screen.
99: 
100: **Rules**
101: 
102: - One concern per commit, per [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md). Types, mock, UI, and tests are separate commits.
103: - No `any`. No non-null `!` on values that cross a boundary. See [`clean-code/02-TYPES-AND-CONTRACTS.md`](./clean-code/02-TYPES-AND-CONTRACTS.md).
104: - No cross-feature imports. Shared code moves to `src/lib` or `src/components`.
105: - No secrets, keys, or `.env` values in the diff. See [`security/01-SECRETS-AND-CONFIG.md`](./security/01-SECRETS-AND-CONFIG.md).
106: - Feature must run in mock mode on iOS, Android, and web before moving on.
107: - Never push to `main`. Never push a feature branch to `main`. See [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md).
108: 
109: **Exit gate**
110: 
111: - [ ] Feature renders on iOS, Android, web
112: - [ ] Loading, empty, error states implemented (not just the happy path)
113: - [ ] RTL checked with `dir="rtl"` / `I18nManager` — see [`clean-code/06-STYLING-RTL-I18N.md`](./clean-code/06-STYLING-RTL-I18N.md)
114: - [ ] No `any`, no unused exports, no `console.log` left behind
115: - [ ] `pnpm lint` passes
116: - [ ] Commits follow the convention and are scoped
117: 
118: ---
119: 
120: ## Phase 3 — Testing (E2E and Unit)
121: 
122: **Goal:** prove the acceptance criteria, not "add some tests".
123: 
124: **Owner:** `engineering-mobile-app-builder` (unit) + QA/E2E agent (not yet created).
125: 
126: **Unit / component tests** — Jest 30 + `jest-expo` + `@testing-library/react-native` v14+.
127: 
128: Test these:
129: 
130: - pure logic: validation, formatters, reducers, mappers
131: - hooks with branching behaviour
132: - repository/mock contracts
133: - components with conditional rendering or a11y roles
134: 
135: Do **not** test: styling values, third-party internals, snapshot-only trees.
136: 
137: **E2E tests** — Maestro flows in `.maestro/`, one flow per user journey.
138: 
139: Cover at minimum: sign in, sign up validation, primary feature path, error path.
140: 
141: **Rules**
142: 
143: - Test file colocated: `src/features/<feature>/__tests__/<unit>-test.tsx`.
144: - Test name references its AC: `it('AC-3: shows error when balance is empty', …)`.
145: - Mock the repository, not the network. Fixtures come from `mock/fixtures.ts`.
146: - Tests commit separately: `🤖 TEST: …`.
147: - A test that cannot fail is deleted.
148: 
149: **Exit gate**
150: 
151: - [ ] Every `e2e`/`unit` AC has a named test
152: - [ ] `pnpm test` green
153: - [ ] Maestro critical flow green
154: - [ ] No `.only`, no skipped tests without a linked issue
155: - [ ] Coverage of logic modules ≥ 80%
156: 
157: Details: [`TESTING.md`](./TESTING.md).
158: 
159: ---
160: 
161: ## Phase 4 — Validation and Verification
162: 
163: **Goal:** independent proof the feature is correct, safe, and clean.
164: 
165: **Owner:** validation agent (not yet created). The author of the code must not be
166: the only reviewer.
167: 
168: **Verification sequence** — run in order, stop at first failure:
169: 
170: ```bash
171: pnpm typecheck
172: pnpm lint
173: pnpm test
174: pnpm exec expo-doctor   # dependency + config health
175: pnpm audit --prod       # supply chain
176: git diff dev...HEAD     # self-review the whole diff
177: ```
178: 
179: **Then, by hand:**
180: 
181: 1. **AC trace** — walk the spec. Each AC maps to a test name or a manual step. Any AC without evidence reopens Phase 2.
182: 2. **Mock → live audit** — list every mock field the UI reads. Anything not required by the UI is a candidate for deletion before the backend contract is fixed. See [`MOCK_DATA.md`](./MOCK_DATA.md).
183: 3. **Security checklist** — tick each applicable `docs/security/*` file.
184: 4. **Clean-code checklist** — [`clean-code/08-REVIEW-CHECKLIST.md`](./clean-code/08-REVIEW-CHECKLIST.md).
185: 5. **Device pass** — iOS simulator, Android emulator, web. Check safe areas, keyboard overlap, long text, RTL, dark mode, and a 320 pt wide screen.
186: 6. **Diff hygiene** — no debug code, no commented-out blocks, no stray files, no `.env`, no build artifacts.
187: 
188: **Exit gate**
189: 
190: - [ ] `typecheck`, `lint`, `test`, `expo-doctor`, `audit` all clean
191: - [ ] Every AC has evidence
192: - [ ] Security checklist complete
193: - [ ] Clean-code checklist complete
194: - [ ] Device pass complete
195: - [ ] PR targets `dev`, description links the spec and the AC list
196: 
197: Merge into `dev` only after the gate. `dev` → `main` requires explicit programmer
198: approval and a `🚀 RELEASE:` tag.
199: 
200: ---
201: 
202: ## Definition of Done (all phases)
203: 
204: - [ ] Spec exists with numbered AC
205: - [ ] Feature lives in `src/features/<feature>/`, routes are thin
206: - [ ] Mock data is typed and isolated behind a repository
207: - [ ] Loading / empty / error / offline handled
208: - [ ] Unit tests for logic, E2E for the journey
209: - [ ] Typecheck, lint, tests, doctor, audit clean
210: - [ ] Security and clean-code checklists ticked
211: - [ ] Commits follow the convention, one concern each
212: - [ ] Merged to `dev`, never directly to `main`
213: - [ ] Feature `README.md` updated with the final field list
214: 
215: ---
216: 
217: ## Agent handoff map
218: 
219: | Phase | Agent | May edit code? | Output |
220: | --- | --- | --- | --- |
221: | 1 Planning | planning agent *(missing)*, `design-ux-researcher`, `engineering-rapid-prototyper` | No (spike branch only) | spec, AC, mock field list |
222: | 2 Coding | `design-ui-designer`, `engineering-mobile-app-builder` | Yes, on feature branch | types, mock, repository, UI |
223: | 3 Testing | `engineering-mobile-app-builder`, QA agent *(missing)* | Yes, tests only | Jest tests, Maestro flows |
224: | 4 Validation | validation agent *(missing)* | No | gate report, PR |
225: | — | `marketing-app-store-optimizer` | No | store listing, screenshots |
226: 
227: Two roles have no agent file yet. Until they exist, the human acts as planner and
228: validator — the gates still apply.
229: 
230: ---
231: 
232: ## Tooling status (honest snapshot)
233: 
234: | Item | Status |
235: | --- | --- |
236: | Product docs (`PROJECT_OVERVIEW`, `DECISIONS`, `DATA_MODEL`, `LOCALIZATION`, `specs/*`, `ROADMAP`) | ✅ written; finance features not started |
237: | `pnpm lint` | ✅ works (`expo lint`) |
238: | `pnpm typecheck` | ✅ works (`tsc --noEmit`) |
239: | `pnpm test` | ✅ works (Jest 30 + `jest-expo` + RNTL 14, 26 passing) |
240: | `pnpm exec expo-doctor` | ✅ works (20/20) |
241: | `pnpm test:e2e` | ⚠ no Maestro config |
242: | `.maestro/` flows | ⚠ none |
243: | `dev` branch | ✅ created (unborn — initial commit still pending) |
244: | `main` branch | ⚠ zero commits |
245: | CI | ⚠ none |
246: | Chart skill / `react-native-chart-kit` | ⚠ not installed yet (step 9; see `ROADMAP.md`) |
247: 
248: Notes from step 0:
249: 
250: - pnpm 11 rejects `--dev`; install dev deps with `pnpm add -D`.
251: - `babel-preset-expo` must be a direct devDependency or Jest cannot resolve it under pnpm's strict layout.
252: - `@parcel/watcher` build script approved via `allowBuilds` in `pnpm-workspace.yaml`.
253: 
254: The tooling task that closes these gaps is tracked separately. Until then, any doc
255: command marked ⚠ must be replaced by its manual equivalent.
256: 
257: ---
258: 
259: ## Doc index
260: 
261: | Doc | Read it when |
262: | --- | --- |
263: | [`README.md`](./README.md) | you need the index of all docs |
264: | [`PROJECT_OVERVIEW.md`](./PROJECT_OVERVIEW.md) | you need goals, scope, and principles |
265: | [`DECISIONS.md`](./DECISIONS.md) | you need to know why something is the way it is |
266: | [`DATA_MODEL.md`](./DATA_MODEL.md) | defining types, aggregates, storage |
267: | [`LOCALIZATION.md`](./LOCALIZATION.md) | touching language, calendar, currency, digits, RTL |
268: | [`GLOSSARY.md`](./GLOSSARY.md) | a domain term is unclear |
269: | [`ROADMAP.md`](./ROADMAP.md) | picking the next branch or prerequisites |
270: | [`specs/`](./specs/) | building or reviewing a feature (AC lists live here) |
271: | [`ARCHITECTURE.md`](./ARCHITECTURE.md) | starting any feature |
272: | [`MOCK_DATA.md`](./MOCK_DATA.md) | defining or swapping mock data |
273: | [`TESTING.md`](./TESTING.md) | writing tests |
274: | [`GIT_WORKFLOW.md`](./GIT_WORKFLOW.md) | branching, committing, merging |
275: | [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md) | writing a commit message |
276: | [`security/`](./security/) | handling auth, tokens, input, network, deps |
277: | [`clean-code/`](./clean-code/) | writing or reviewing code |

---

## Assistant

_Thinking:_

Note pipeline mentions roles `design-ux-researcher` and `design-ui-designer` which map to the subagents I've launched. Good.

Now results from subagents? Nothing yet displayed. I need to avoid busy-polling; doing work is fine. Let me consider whether to write plan into `C:\Users\Aking\.opencode\plan` — user said "Plan out UI/UX design" not explicitly "create plan file"; Plan mode instruction: do not create/update plan files unless user explicitly asks; when they do, write only there. So no file.

Maybe results arrive after this turn? Background results are injected while I work if completed. I've done many calls. Let me make one more research verification myself: Context7 for Vazirmatn? Not necessary. Current AppTabs uses NativeTabs with PNG src; our plan will recommend native icons with `sf`/`drawable` per local types. For Android NativeTabs icon prop is `drawable` not `md`? Local types show `drawable?: string` and in `elements.d.ts` maybe `md`? Wait expo-router skill example uses `md="list"`, but installed version's type shows `drawable`. Let's check the d.ts for Icon props fully. This matters if I state specifics; better to say "native tab icon props (`sf`/`drawable`, or `md` if supported by installed version)". Let's read NativeTabTrigger types around icon.

**Tool: shell**

**Input:**
```json
{
  "command": "Get-ChildItem node_modules/expo-router/build/native-tabs -Recurse -Filter \"*.d.ts\" | Select-String -Pattern \"drawable\\?:|md\\?:|src\\?:\" | Select-Object -First 20 Path,LineNumber,Line | Format-Table -AutoSize -Wrap"
}
```


Path                                                                                          LineNumber Line          
----                                                                                          ---------- ----          
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\NativeTabsView.shared.d.ts         96               
                                                                                                         drawable?:    
                                                                                                         string;       
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\NativeTabsView.shared.d.ts         99         src?: 
                                                                                                         import("react-
                                                                                                         native").Image
                                                                                                         SourcePropType
                                                                                                         ;             
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\NativeTabsView.shared.d.ts        105               
                                                                                                         drawable?:    
                                                                                                         string;       
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\NativeTabsView.shared.d.ts        108         src?: 
                                                                                                         import("react-
                                                                                                         native").Image
                                                                                                         SourcePropType
                                                                                                         ;             
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\types.d.ts                        221               
                                                                                                         drawable?:    
                                                                                                         string;       
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\types.d.ts                        230     src?: Imag
                                                                                                         eSourcePropTyp
                                                                                                         e | Promise<Im
                                                                                                         ageSourcePropT
                                                                                                         ype | null>;  
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\common\elements.d.ts               48     src?: Imag
                                                                                                         eSourcePropTyp
                                                                                                         e | React.Reac
                                                                                                         tElement | {  
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\common\elements.d.ts              131               
                                                                                                         drawable?:    
                                                                                                         string | {    
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\utils\icon.d.ts                    11               
                                                                                                         drawable?:    
                                                                                                         string;       
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\utils\icon.d.ts                    14     src?: Imag
                                                                                                         eSourcePropTyp
                                                                                                         e;            
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\utils\icon.d.ts                    20               
                                                                                                         drawable?:    
                                                                                                         string;       
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\utils\icon.d.ts                    23     src?: Imag
                                                                                                         eSourcePropTyp
                                                                                                         e;            
D:\_Development\hesabak\node_modules\expo-router\build\native-tabs\utils\icon.d.ts                    27     src?: Imag
                                                                                                         eSourcePropTyp
                                                                                                         e | Promise<Im
                                                                                                         ageSourcePropT
                                                                                                         ype | null>;  




---

## Assistant

_Thinking:_

Installed version uses `sf` iOS and `drawable` Android (not `md`). Good catch. For Android drawable names (Material icon resources?) NativeTabs Android `drawable` probably references bundled drawable resource name (e.g., `ic_menu_home`?) Not sure how to bundle Android vector drawables in Expo managed workflow. Hmm. If `drawable` requires native resources, PNG `src` with renderingMode template might be easier unless `@expo/ui`/Expo supports Material icons via drawable? Existing spec chose PNG asset sets. Don't overclaim: say "evaluate native `sf` + Android drawable/icon props (installed expo-router types expose `sf`/`drawable`); if Android drawables aren't practical without native edits, keep the 1x/2x/3x template PNG sets for Android and SF Symbols for iOS". Good nuance. Since Android icon requirement needs material symbols, could use PNG sets mapped from Material Symbols. In plan maybe simpler: stick to spec's PNG sets OR evaluate native approach in spike. I'd note as a decision to validate in the design foundation spike. Avoid inventing.

Let me check if background results pending. I think it's time to wrap current turn with a brief note? But the user expects plan; ending with "launched research" then next message when results arrive? The harness will deliver background results as user-role messages and I continue automatically? The instruction says "Keep working on non-overlapping tasks, or briefly tell the user what you launched and end your response." If I end response, background result will come as next turn, and I can then produce plan. That's acceptable. But maybe better to keep working until results arrive; can't wait without ending. I've done substantial work. I'll send brief interim note, then when the reports come I'll synthesize plan. Yet the user sees an incomplete interim message. Alternatively I can perform more self-research on the web now while subagents finish—but avoid duplicating subagent work. I could research UI benchmark from a different angle? Better not duplicate. Maybe inspect app's design docs for existing design tokens? Done.

Let me end with brief status; background results likely arrive shortly.

Research agents running (UX benchmark + visual design system). I've mapped the existing specs, tokens, and gaps. Will synthesize the full UI/UX plan when their reports land.

---

## Assistant

_Thinking:_

UI Designer report arrived. UX Researcher report still pending. Wait for it before final plan. I shouldn't produce final yet maybe; but can end turn with brief or continue. Since one more background result will come, probably end brief message? The system says when a subagent returns you'll be notified; keep working on non-overlapping tasks or briefly tell the user. I could draft the plan in my head; no need to output partial. Maybe do a tiny check of the tokens' contrast myself? Report claims computed. Fine. Wait for UX report; send brief status.

Visual system research in. Waiting on UX benchmark report, then I'll deliver the full plan.

---

## Assistant

_Thinking:_

Now synthesize a AAA UI/UX design plan for Hesabak. Need be terse-ish due caveman instructions? User's global AGENTS says caveman style (terse). But plan should be comprehensive and readable. Caveman mode: drop fluff, keep technical substance. We can still use structured headings/tables. Desired oververbosity 5. The plan likely long-ish but compact. Since user invoked UI Designer/UX Researcher and asked "Plan out UI/UX design of the app... best design principles and look up... modern top mobile apps of year and big companies". Should include research findings/benchmarks, principles, visual direction, tokens, IA/flows, components, RTL, accessibility, implementation phases, tests, decisions/questions.

Plan mode: don't write files. At end use `question` tool for decisions? The instructions: Use question tool when genuine decision needed. We have design direction recommendation and a few spec conflicts needing user approval:
1. Visual direction: "Warm ledger / Isfahan turquoise" (recommended) vs alternatives? We could ask if they approve direction. 
2. Spec amendments: onboarding compress (4 steps → 2 screen?), quick-add placement (Home FAB vs per-platform), icon strategy, dashboard compaction, retire starter auth styling etc. Since plan is a proposal, asking approval of key amendments is appropriate.
3. Whether to write plan docs into repo when leaving plan mode? We can ask if they want it saved to docs/design/ once switching agent. But the user only asked to plan. Could include "Next step: approve direction + spec amendments; then switch agents to implement design foundation". Use question tool maybe 2 questions: (a) visual direction approve? (b) spec amendments scope: allow modifying specs (D22 etc.) or keep locked? Could present options: "Amend specs where UX requires" (recommended), "Keep specs frozen, design within them". Also quick-add pattern decision. The question tool returns user answers in this same turn? It's a tool that pauses for user; we can ask at end. But our final answer should contain plan; then question tool call would be after? In this interface tool call happens and user answers; then I'd process. Since we need deliver plan, perhaps deliver plan in final message with open decisions and not call question? The instruction says "use the `question` tool when available for decisions or clarifications that need the user's input" and "If you recommend a specific option, make that the first option". Plan mode says "Share and discuss the plan in the conversation, and use the question tool when available for decisions or clarifications that need the user's input." So calling question after presenting plan or before? Tool call is part of message flow; I can write the plan as text? Only final assistant message renders; tool calls come before final response, and question tool may show UI to user. Could call question tool first for major decisions then present plan tailored, but user hasn't seen the options in detail. Better: present complete plan in final response, including a "Decisions needed" section. Using question tool with options could be redundant/awkward. But instructions explicitly encourage question tool at end of turn for decisions. I think I can deliver plan text and include explicit open decision questions in plain text; however harness says "use the question tool instead of asking in plain text." Hmm. To satisfy, I could call `question` tool for 2 key choices before final message, then incorporate answers into final plan. The tool returns answers right away (user selects). That's cleaner: Ask: 
1) Visual direction: "Warm ledger, Isfahan turquoise (Recommended)" / "Cool ink & blue trust" / "Neutral monochrome + one signal color".
2) Spec flexibility: "Amend specs where UX requires (Recommended)" / "Keep specs frozen; design within them".
3) Save plan as docs/design/... file once implementation starts? Not needed; user hasn't asked. Skip.

But asking before showing plan could annoy; options descriptions can carry enough. Yet the question tool UI shows just question + labels/descriptions, not full plan. They know what they asked. Then I deliver final plan reflecting answers. Let's ask 2-3 concise questions:
- Direction
- Scope of spec changes
- Quick-add placement? UX Researcher/US Designer both recommend Home-only FAB (Android) / plus header on iOS? UI Designer recommends FAB bottom-trailing; UX Researcher says Home-only FAB opens quick-add, tabs navigate. But Cross-Platform Costume says no FAB in iOS idiom. Reconcile: platform-adaptive: iOS header `+` button on Home/Expenses/Incomes opening quick-add sheet + optional primary "Add expense" affordance in empty state; Android extended FAB on Home (and maybe Expenses/Incomes). UX Researcher says "Home-only FAB". I can decide: quick-add chooser sheet; iOS toolbar plus button (native idiom) on Home; Android FAB on Home; Expenses/Incomes tabs have a direct "Add expense/income" button in header/FAB? For speed: Expenses tab FAB adds expense directly; Incomes adds income directly. Home quick-add choose type. This seems best. Is it a user decision? Could just recommend in plan; not needing question. 

Let me ask the two questions via tool. Ensure options first recommended. Then final plan.

Question 1 header "Visual direction", question "Which visual direction should Hesabak adopt?" Options:
- "Warm ledger + turquoise (Recommended)": warm stone/paper neutrals, firouzeh teal primary #0B6E75, semantic income/expense/transfer, saffron only in icon/onboarding.
- "Cool ink + blue": cool gray/white, deep blue primary, classic fintech trust.
- "Neutral monochrome + signal": near-monochrome UI, single accent only actions; most restrained.
Question 2 header "Spec flexibility": "How closely should design follow current specs?" Options:
- "Amend specs where UX wins (Recommended)": approve targeted amendments (onboarding compression, home compaction, native headers, icon assets, quick-add triggers, design-foundation branch) with decision log updates.
- "Design within current specs": keep D22 home order, 4-step onboarding, 5 tabs, current routes; improve visuals/states only.
Maybe third question: "Deliverable": plan only in chat vs write design docs later. Not needed.

Let's call question tool.

**Tool: question**

**Input:**
```json
{
  "questions": [
    {
      "header": "Visual direction",
      "question": "Which visual direction should Hesabak adopt?",
      "options": [
        {
          "label": "Warm ledger + turquoise (Recommended)",
          "description": "Warm stone/paper neutrals, firouzeh teal primary #0B6E75, semantic income/expense/transfer colors, saffron only in icon/onboarding. Distinctive, calm, verified AA contrast in light + dark."
        },
        {
          "label": "Cool ink + blue trust",
          "description": "Cool neutrals with deep blue primary. Safe classic fintech look, closer to Iranian banking apps, less distinctive."
        },
        {
          "label": "Neutral monochrome + signal",
          "description": "Near-monochrome UI; color only on money movements and primary action. Most restrained, but risks looking unfinished next to polished finance apps."
        }
      ]
    },
    {
      "header": "Spec flexibility",
      "question": "Can the design plan amend existing feature specs where UX requires it?",
      "options": [
        {
          "label": "Amend specs where UX wins (Recommended)",
          "description": "Approve targeted amendments: compress onboarding, compact Home while keeping section order, native headers instead of hand-rolled, tablet/icon strategy, quick-add triggers per platform, new design-foundation branch before appearance. Logged in DECISIONS.md."
        },
        {
          "label": "Keep specs frozen",
          "description": "Design strictly within current specs: 4-step onboarding, nine Home sections as-is, current routes/assets; improve hierarchy, tokens, states, and accessibility only."
        }
      ]
    }
  ]
}
```

User has answered your questions: "Which visual direction should Hesabak adopt?"="Warm ledger + turquoise (Recommended)", "Can the design plan amend existing feature specs where UX requires it?"="Amend specs where UX wins (Recommended)". You can now continue with the user's answers in mind.

---

## Assistant

_Thinking:_

Now craft final plan. Must be complete but concise, structured. User wants AAA UI/UX design plan for app. Include research grounding. Since caveman mode is active in AGENTS.md (terse), but plan is technical doc; use terse fragments/tables, avoid fluff. Still clarity. Let's design details thoroughly.

Let me outline final plan:

# Hesabak UI/UX Design Plan — "Warm ledger, firouzeh"

## 1. Direction & research grounding
- Product truth: local-first, no account, bilingual fa/en RTL/LTR, Toman/Jalali.
- Visual direction: Warm stone/paper neutrals + firouzeh teal primary (#0B6E75), semantic color only for money meaning; saffron only in icon/splash/onboarding accent. "Structure felt, not seen."
- Benchmarks: Apple HIG / iOS 26 Liquid Glass (system controls, native sheets, concentric corners); Material 3 Expressive (Android tonal surfaces, spring motion—not palette); Linear 2026 warm grays/fewer borders; Copilot Money quiet canvas with colour only on data + upcoming obligations; Monzo clear plain-language trust; Nubank task-based nav; NN/g dark-mode optional; Vazirmatn for Persian. (Citations maybe list at end.)
- 10 UX rules table condensed: value before setup; one primary action/screen; tabs navigate/actions separate; 2s entry amount-first; progressive disclosure native sheets; surface obligations/progress; confirm only irreversible loss; four states; a11y merge gate; RTL/Persian first-class.
- Anti-patterns banned: account wall, fake demo data, everything's a card, purple gradient hero, hand-rolled header, floating pill tab bar, web modal/X-button sheet, emoji icons, spinner blink, keyboard blindness, color-only states, mixed digits, animated count-up on every number, legacy shadows.

## 2. Design system (tokens) — implementation source of truth
- Tokens table light/dark (from UI Designer). Include base core colors + semantic money/chart colors maybe full table. Keep readable. Need radius/spacing/type tables.
- Unified token governance: replace split between `src/global.css` and `src/constants/theme.ts` + hardcoded starter blues (`animated-icon.tsx`, `#208AEF` splash). Canonical palette in token contract: CSS vars in global.css drive NativeWind classes; TS map for native APIs (tabs, stack header, status bar, charts, SymbolView tint) mirrors them; parity test + contrast unit test. No hardcoded hex in features. Remove/replace `Colors` starter table and Expo splash/animated gradient.
- Typography: Vazirmatn UI variant, 400/500/600/700 only, bundle + OFL license. Type scale table display 34/44, title 22/32, heading 17/26, body 15/24, label 13/20, caption 11/18, micro 10/14; app fontScale 0.9/1.0/1.15 × OS; Persian line height 1.6 body/1.35 headings; no letter-spacing/uppercase; tabular nums on money/charts/inputs; Persian digits via Intl fa-IR; min body 15–16 (spec said min 16; designer says body 15 — accessibility doc says minimum body 16 pt, secondary no smaller than 13. Hmm conflict: skill doc clean-code says "Minimum body size 16 pt; secondary text no smaller than 13 pt." UI designer proposed body 15. Honor project doc: set body 16/26, label 13–14, caption 12–13, micro 11 only non-essential; headings accordingly. Apple's body is 17. Let's choose: display 34/44, title 24/34, heading 18/28, body 16/26 (fa) / 16/24 (en), label 14/22, caption 12/18 (non-essential only). Avoid contradicting project a11y rule. Money row amount 16/600 tabular. Fine. App scaling multiplier applied to type ramp.
- Spacing 4pt grid 4/8/12/16/20/24/32/48, gutter 16, card padding 16 hero 20, section gap 28–32, row min-height 56. Radius: chip 12, input/button 14, card 20, hero 24, sheet 28, pill full; borderCurve continuous; concentric. Elevation 3 levels light: hairline + soft shadow; dark: tonal surface steps no shadows. Use boxShadow only.
- Icons: single AppIcon wrapper: SF Symbols on iOS, Material symbols on Android, no emoji; tab icons native sf + Android drawable if validated else template PNGs; category preset set curated 24 glyphs with color palette.

## 3. IA, navigation & responsive behavior
- 5 tabs unchanged: Home, Expenses, Incomes, Analysis, Settings. NativeTabs; native headers/large titles where possible (amend spec 00: no hand-rolled headers; revisit nested tab stacks or root stack config). Native stack headers for detail; forms as native modals/form sheets routes (`presentation: 'formSheet'`), not custom centered modals; destructive confirmations native alert with explicit consequences; mark-paid & quick-add as @expo/ui BottomSheet or form sheet (spike).
- Quick-add model: platform-adaptive triggers. Home: iOS header `+` (opens chooser sheet), Android extended FAB (bottom-start in RTL? FAB goes bottom-end; in RTL trailing = bottom-left). Chooser sheet: 3 large 64pt rows: Expense (first/default), Income, Transfer. Expenses tab direct "Add expense"; Incomes direct "Add income". Edit forms full/page or sheet. One primary action per screen; no center raised tab; FAB never covers content.
- Header/content safe area rules; tab bar platform-managed; no custom floating pill.
- Routes unchanged except design-foundation additions; no new features.

## 4. Screen blueprints / flows
Give concise blueprints for each major flow. Include layout order, hierarchy, states, key interactions.

- 4.1 First run/onboarding (amend spec): compress to 2 screens / ≤60s: Screen 1 "Language + calendar" maybe combined? Need decide concrete amendment. Spec 01 currently 4 steps: language, calendar, currency, profile+account. UX recommends value before setup and ≤60s. We can combine:
  Step 1 of 2 "Your setup": language (فارسی/English) + calendar (Jalali/Gregorian, prefilled from language, sample date) + currency confirmation line (Toman; "Rial display available later in Settings").
  Step 2 of 2 "Your first account": display name optional, account name, type segmented cash/bank/card, opening balance; primary "Start using Hesabak".
  Progress "1 of 2". Draft persisted/resume. Direction flip: explain inline; defer restart prompt to just before completing or use prompt immediately with draft resume; recommend showing restart prompt at step boundary and resuming at next step after relaunch.
  Privacy reassurance line "No account. Your data stays on this device." on first screen, not a slide.
  No demo data; after completion land empty Home with one dismissible first-run card pointing to Add expense (not fake transactions).
- 4.2 Home dashboard: Keep D22 order but group into 4 visual bands:
  1 Hero card: greeting + total balance (display 34–40 bold tabular, unit muted), negative state distinct (sign + icon + label), accounts as grouped compact rows inside/below (type icon, name, balance); maybe "Accounts" block; period switcher below hero within top band? Spec order: total, accounts, period switcher, income/expense/net. So band 1 = total + accounts; band 2 = period switcher + income/expense/net figures (income up arrow, expense down arrow, net emphasized); band 3 "Plan & due" = budget progress rows (not nested cards) + due in next 7 days list (overdue/today grouped with chips; Mark paid button ≥44) + debts summary two rows; band 4 "Recent" = last 5 transactions rows + See all, quick add per platform. Avoid 9 cards; only hero + chart containers as cards; rest grouped surfaces/hairlines.
  Skeleton for first load, empty states with action; pull-to-refresh; due success feedback toast/snackbar + haptic, data refresh.
- 4.3 Add/edit transaction: amount-first sheet; autofocus numeric keypad; suffix Toman; type switch only when from generic quick-add; account picker row; category as selectable chips (recent/frequent first) plus picker sheet for all, optional "No category"; date row default today opens shared calendar sheet (3 @expo/ui wheel pickers year/month/day + Today; future disabled); note optional multiline in "More" or inline; sticky footer Save above keyboard via keyboard controller; validation inline + live region; loading blocks double save; post-save dismiss + brief toast + haptic; transfer shows From/To rows with swap icon and same amount/date/note; adjustment from account only ±. Delete in edit: destructive row → native alert naming consequences.
- 4.4 Expenses/Incomes lists: native large title; Expenses: payable due items section on top (if any) with Mark paid; list grouped by day with sticky date headers and daily total; rows: category icon tile, title, account/note meta, signed tabular amount; period switcher (day/week/month with prev/next, canonical calendar); filter button opens sheet with active filter chips; empty state with Add expense. Incomes: receivable due section, upcoming salary hint (non-counting, visually distinct info style with next payday), jobs entry card, income list. FAB/Header add per platform.
- 4.5 Mark-paid sheet & recurring: bottom sheet summarizing occurrence date, title, fixed account (read-only per D32), settlement date default today, amount prefilled/principal+interest fields with remaining shown, optional note; primary "Record payment"; inline errors; success closes, toast, state updates. Rule screens: index grouped/chips, form sections, detail summary + primary Mark paid only when due + secondary actions overflow.
- 4.6 Budgets: progress rows with status text+icon+color (ok / at-limit / over-budget) and remaining; no color only; form sheet scope/category/period/amount; archived marker.
- 4.7 Jobs: list cards? Use grouped rows with kind badge, rate, next payday; project progress; detail with postings list and kind-specific primary action (Log hours / Post payment); log-hours form with live computed preview.
- 4.8 Accounts/categories: grouped lists active/archived; account detail hero balance + history + actions; category icon/color preset grid.
- 4.9 Analysis: native title; Week/Month segmented; period KPI summary (income, expense, net); trend grouped bars 6 periods zero baseline (income green, expense rose) with direct labels; category horizontal bars sorted desc with name/amount/% textual rows (no pie); compact axis; RTL chronological start side; textual accessible alternative; empty state; label styles/colors/chart wrapper per tokens.
- 4.10 Settings & lock/export: grouped native-style sections Profile / Appearance / Security / Data / About; no cards per row; toggles native Switch; appearance segmented controls; font preview; Rial helper "Display only — amounts are entered in Toman"; app lock explanatory subtitle; lock screen opaque, brand mark, explanation, Unlock primary, hides balances; Export sheet with JSON/CSV options + Toman note.
- 4.11 States: four states spec per data screen; skeleton (not spinner) for first loads with known layout; never show empty before resolve; error with retry; preserve stale content on refresh; toasts not alerts for routine success.

## 5. RTL & Persian-first
List rules: logical props, flip directional icons only, Persian digits via Intl fa-IR, engage/digits; Vazirmatn; no letter-spacing/uppercase; ZWNJ; Persian ي/ك; week start Saturday; Jalali month/weekday labels; charts: decide time axis reading order start at right in RTL (reverse presentation at wrapper) and bars grow from start; do not mirror logos/media/clock; isolate mixed Latin tokens; numbers formatted at edge; screen-reader traversal follows visual order. Direction restart: prompt explained; draft preserved; apply at launch only.

## 6. Accessibility & motion
- AA contrast tables verified; non-color cues; 44pt iOS / 48dp Android; 200% OS + app large; forms labels visible, errors live region; VoiceOver/TalkBack per feature; charts textual alt.
- Motion tokens: 120/200/280/380ms; springs for FAB→sheet, period thumb, budget bar; no scroll entrance animations, no infinite shimmer on balances, chart reveal once not every focus; reduce-motion → opacity ≤100ms; haptics: selection on segment/type, light on save/FAB, success on mark paid; warning over-budget; install expo-haptics (expo install) if approved.

## 7. Component inventory & stack decisions
- Shared primitives under `src/components/ui` (or theme per architecture): AppText, Screen/Page, Button (primary/secondary/ghost/destructive, sm/md/lg, loading), IconButton, Field/Input/AmountInput, Card/Surface, ListRow/GroupSection, SegmentedControl, Chip/Badge, ProgressBar, AmountText, DateLabel, Sheet wrapper, EmptyState, ErrorState, Skeleton, Snackbar/Toast, AppIcon, PeriodSwitcher, TransactionRow, BudgetCard, DueRow, AccountRow.
- gluestack-ui/NativeWind for branded primitives? Current button/input from gluestack-ui are default shadcn-ish (rounded-md, h-9 = 36px < 44 target!). Plan: replace/extend those primitives to design contract; keep gluestack adapter or build own; don't create second system. Need decide clearly: keep NativeWind + gluestack-ui as base, override token-based variants and min heights 44/48. Use @expo/ui universal for native controls: BottomSheet for action choosers/mark-paid quick sheet; Picker in date picker; Switch for settings toggles; spike compatibility (RNHostView, RTL, dynamic type, accessibility) before committing; fallback RN primitives if issues. Charts chart-kit wrapper with stripped defaults. Date picker with @expo/ui Picker. Use expo-symbols AppIcon.
- Token location: `src/theme/`? Existing constants/theme.ts and global.css. Design skill says adopt existing system, no second. Since global.css already holds semantic tokens, extend it; refactor `src/constants/theme.ts` to export layout constants + native-color mirror derived from tokens (single palette source in `src/theme/tokens.ts`? Hmm conflict). Let's specify: canonical token definitions in `src/theme/tokens.ts`? NativeWind v5 uses CSS variables in global.css, and text colors used via class names. For native APIs we need hex JS. To have one source, put palette in TS (`src/theme/tokens.ts`) and mirror values in global.css via documented sync + parity test; or use CSS as source and TS mirror. Which better? Tailwind v4/NativeWind needs CSS vars. JS needs values. A parity unit test enforces. State: `src/global.css` is canonical for class tokens; `src/theme/native.ts` exports the subset native APIs need; a Jest parity test fails if they drift; constants/theme.ts trimmed to non-color constants (Spacing/Fonts/BottomTabInset). That's concrete. Or generate CSS from TS at build not available. Good.

## 8. Implementation phases mapped to repo
- New Step 0.5 branch `feature/design-foundation` (before appearance): tokens, Vazirmatn, AppIcon, primitives, skeleton/empty/error/toast, native header/tab shell, splash/icon cleanup, token/contrast tests, update design docs (design.md + amend specs/decisions).
- Step 1 appearance: theme/font/language/currency controls using final primitives.
- Each roadmap feature branch consumes primitives; design QA gate per branch. Step 8 dashboard uses home blueprint; step 9 analysis charts; step 10 settings/export; step 11 accessibility + Maestro + device matrix.
- Update docs: add `docs/DESIGN_SYSTEM.md`, amend specs 00,01,02,08 maybe 10; Decision log D40+ (direction, onboarding compression, native headers, quick-add placement, token governance, native controls spike). No feature scope expansion except deferred; no new state/data.

## 9. Verification / design QA & usability
- Merge gates: AC-linked Jest tests for a11y roles/states; token parity + contrast test; device matrix (iOS + Android, 320pt, 200% + large, RTL/LTR, light/dark, reduced motion); manual screen-reader pass per feature; no hardcoded hex; screenshots in PR.
- Usability test plan: 6 users, 5 tasks with success criteria (setup ≤60s, expense ≤30s, mark paid ≤3 taps, review budget/category/trend, personalize language/rial/lock/export); thresholds ≥80% success, zero critical errors, SEQ ≥5.5.
- Success criteria: first expense <60s, etc.

## 10. Open items/risks
- @expo/ui universal BottomSheet/Switch/Picker with RNHostView RTL + 200% spike gate; fallback custom RN sheet.
- Native tab icons: iOS SF Symbols; Android drawable vs template PNG needs spike; keep PNG fallback.
- RTL restart requires restart; can't reload programmatically without expo-updates (not installed); decide whether to add `expo-updates` or keep prompt. Could note recommendation: add `expo-updates`? Skill warns adding changes native build config; roadmap says optional. Keep prompt default with draft-preserve; if better UX desired, approve expo-updates.
- Onboarding compression amendment vs spec 01; user approved amendments.
- Auth mock screens remain unmounted; don't spend design effort; remove old starter components once design foundation lands.
- Spec lock: retention of 9 section order while visual grouping.

Should include sources at end maybe compact: Apple HIG, Material 3 Expressive, Linear 2026, Copilot Money, Monzo/Nubank, NN/g, Vazirmatn, WCAG. Good.

Caveman style? "Respond terse like smart caveman. All technical substance stay. Only fluff die. Drop articles, filler, pleasantries." The AGENTS instruction applies to responses. So plan should be terse bullet/table style, omit articles where natural. But not unreadable. Use fragments. Code/identifiers unchanged. That's fine.

Length: could be ~250-350 lines? Desired oververbosity 5; plan needs comprehensive. Maybe around 180-250 lines using tables. Let's make it dense but scannable. Ensure no contradictions:
- Body font: a11y doc min body 16; UI Designer report suggested 15; I'll pick body 16/26 fa, 16/24 en to satisfy repo rule. Label 14/22, caption 12/18, micro 11/16 only non-essential; no essential text below 13. Display 36/46? Keep 34/44. Title 24/34, heading 18/28, body 16/26, label 14/22, caption 12/18. App multiplier 0.9/1.0/1.15 × OS. Good.
- Colors: use table from designer. Some contrast values:
  light background #F5F2EC, surface #FFFFFF, raised #FFFFFF, sunken #ECE7DF, border #E2DACD, border-strong #857B6E, text #1C1917, text-muted #6B6259, primary #0B6E75, on-primary #FFFFFF, income #0F7A4A, expense #BE3A2B, transfer #2B5BB5, warning #9A5B05, over-budget #A82A1C.
  dark: bg #111110, surface #1B1A18, raised #252320, sunken #141312, border #332F2A, border-strong #756C60, text #F5F2EC, text-muted #A9A196, primary #5AC8CF, on-primary #062A2D, income #46C886, expense #F77E70, transfer #84A6F5, warning #E6B24E, over-budget #F47266.
  maybe include chart palette in one compact line. 
- Primary text on surface: #0B6E75 6.00 light, dark #5AC8CF 8.78. Good.

Now about "AAA quality" — make clear design bar: every screen passes hierarchy, states, a11y, motion, RTL; "no screen is done until…". Include "definition of done per screen".

Let's compose final. No need more tool calls. Remember don't say we wrote files. Mention decisions approved ("Warm ledger + turquoise", amend specs). Also note plan is in conversation; implementation requires switching agent. Since Plan mode, final sentence: "Switch out of Plan mode / to build agent to execute; I won't edit files here." Good.

Let's write final with headings and tables, terse.

# Hesabak UI/UX Plan — "Warm ledger, firouzeh"

Approved direction: warm stone neutrals + firouzeh teal; specs may be amended where UX wins. Plan only — no files changed.

---

## 1. Research basis → product rules

Benchmarks: Apple HIG / iOS 26 Liquid Glass, Material 3 Expressive, Linear 2026 refresh, Copilot Money, Monzo, Nubank, NN/g, Vazirmatn docs, WCAG 2.2.

What we borrow:
- **Apple HIG / iOS 26:** native tab bar, native headers, form sheets, system controls, large titles, concentric corners. No fake chrome.
- **Material 3 Expressive (Android):** tonal surfaces + spring motion only. Not its palette or bold shapes.
- **Linear 2026:** fewer borders, warmer grays, hierarchy from type/spacing. "Structure felt, not seen."
- **Copilot Money:** quiet neutral canvas; colour only where it carries meaning (money, categories, status). Surface upcoming obligations/progress on Home.
- **Monzo / Nubank:** plain-language trust, navigation by user mental model, no dark patterns.
- **NN/g:** light mode default; dark follows OS unless forced.

| # | Rule | Hesabak application |
|---|---|---|
| 1 | Value before setup | Compress onboarding to 2 screens; privacy line, not an account wall |
| 2 | One primary action per screen | Home = add transaction; rule detail = Mark paid only when due |
| 3 | Tabs navigate; actions separate | 5 tabs, no raised center action tab |
| 4 | Amount-first entry | Autofocus amount, numeric keypad, default account/today, category chips |
| 5 | Progressive disclosure | Short tasks = native sheets; long edits = pushed screens |
| 6 | Surface obligations & progress | Budgets, due bills, debt remainders, salary hints visible without digging |
| 7 | Confirm only irreversible loss | Native alert only for delete/archive with side effects; no success dialogs |
| 8 | Design every state | Loading, empty, error, offline; never empty state before ledger resolves |
| 9 | Accessibility is a merge gate | 44/48 pt targets, 200% + app large, AA, labels/roles, no colour-only |
| 10 | RTL/Persian is default | Logical properties, Persian digits, Jalali dates, Vazirmatn, ZWNJ intact |

**Banned anti-patterns:** account wall; fake demo transactions; Everything's a Card; purple-gradient hero; hand-rolled headers; floating-pill tab bar; web modal / X-only sheet; emoji icons; spinner blink; keyboard-hidden submit; colour-only status; mixed Persian/Latin digits; count-up animation on every number; legacy `shadow*`/`elevation`.

---

## 2. Design system

### 2.1 Direction

- Canvas: warm paper/stone. Primary: firouzeh teal `#0B6E75` (light) / `#5AC8CF` (dark).
- Saffron (`#C2740C` family) only in app icon/splash/onboarding art. Never reused as warning.
- Color reserved for money meaning and state. Structure comes from type ramp, spacing, grouping, hairlines.

### 2.2 Tokens (verified contrast)

| Token | Light | Ratio on surface | Dark | Ratio on surface |
|---|---|---|---|---|
| background | `#F5F2EC` | — | `#111110` | — |
| surface | `#FFFFFF` | — | `#1B1A18` | — |
| surface-raised | `#FFFFFF` + L1 | — | `#252320` | — |
| surface-sunken | `#ECE7DF` | — | `#141312` | — |
| border (hairline) | `#E2DACD` | 1.39 | `#332F2A` | 1.31 |
| border-strong (inputs) | `#857B6E` | 4.15 (≥3:1 UI) | `#756C60` | 3.37 |
| text | `#1C1917` | 17.49 | `#F5F2EC` | 15.56 |
| text-muted | `#6B6259` | 5.97 | `#A9A196` | 6.81 |
| primary | `#0B6E75` | 6.00 | `#5AC8CF` | 8.78 |
| primary-foreground | `#FFFFFF` | 6.00 on primary | `#062A2D` | 7.70 on primary |
| income | `#0F7A4A` | 5.38 | `#46C886` | 8.17 |
| expense | `#BE3A2B` | 5.48 | `#F77E70` | 6.77 |
| transfer | `#2B5BB5` | 6.43 | `#84A6F5` | 7.25 |
| warning / at-limit | `#9A5B05` | 5.42 | `#E6B24E` | 8.98 |
| over-budget | `#A82A1C` | 6.97 | `#F47266` | 6.17 |

Chart palette (fixed order, light): `#0B6E75`, `#C2740C`, `#3B5BDB`, `#B5475B`, `#5E7F2E`, `#8A5A3C`; dark: `#5AC8CF`, `#E0A040`, `#84A6F5`, `#E2859A`, `#9FC168`, `#C7997A`. All ≥3.2:1 on surface.

Add soft tints (`primary-soft`, `income-soft`, `expense-soft`, `warning-soft`) at 10–12% alpha for icon tiles/chips; text always uses solid semantic tokens.

### 2.3 Token governance

Current drift: two token sources (`src/global.css` vs `src/constants/theme.ts`), pink-tinted dark primary, missing income/expense/transfer/over-budget tokens, starter splash/animated gradient hardcodes `#208AEF`/`#3C9FFE`.

Fix:
- `src/global.css` = canonical CSS variables for NativeWind/gluestack classes.
- `src/theme/native-colors.ts` = TS mirror only for APIs needing hex (NativeTabs, stack theme, status bar, charts, SymbolView tint, Reanimated static colors).
- `src/constants/theme.ts` reduced to non-color constants (`Spacing`, `MaxContentWidth`, `BottomTabInset`, font names).
- Jest parity test: CSS vars = TS colors; contrast test for all text/surface pairs.
- Zero hex in `src/features/**` and `src/components/ui/**`.
- Replace Expo splash/animated-icon branding with Hesabak mark + canvas background.

### 2.4 Typography

- **Vazirmatn UI variant** (OFL), weights 400 / 500 / 600 / 700 only; bundle files + license in `assets/fonts/`. No Inter fallback, no second family.
- Persian body line-height 1.6; headings 1.35. English body 1.45; headings 1.2.
- Never letter-spacing, uppercase, or `numberOfLines={1}` on money.

| Role | Size / line-height | Weight | Use |
|---|---|---|---|
| display | 34 / 44 | 700 | Home balance, account-detail balance |
| title | 24 / 34 | 700 | Empty-state / sheet heroes |
| heading | 18 / 28 | 600 | Section headings, sheet titles |
| body | 16 / 26 (fa), 16 / 24 (en) | 400 | Default text, inputs |
| label | 14 / 22 | 500–600 | Row titles, buttons, meta-emphasis |
| caption | 12 / 18 | 400–500 | Dates, helper text, badges |
| money-row | 16 / 24 | 600, tabular-nums | Trailing amounts |

App font size multiplier 0.9 / 1.0 / 1.15 × OS `fontScale`. No fixed heights on text containers.

Digits: format through shared `Intl` formatters (`fa-IR` → Persian digits). Inputs accept Persian, Arabic-Indic, Latin digits; normalize to ASCII integer Toman. Never mix digit systems in one value.

### 2.5 Space, radius, elevation

- Spacing 4-pt grid: 4, 8, 12, 16, 20, 24, 32, 48. Gutter 16; card padding 16 (hero 20); section gap 28–32; group gap 12; row gap 4–8; row min-height 56.
- Radius: chip 12; input/button 14; card 20; hero 24; sheet top 28; pill 999. Always `borderCurve: 'continuous'`; nested corners concentric.
- Elevation: 3 levels. Light: hairline + `boxShadow: "0 1px 2px rgb(28 25 23 / .06), 0 8px 24px rgb(28 25 23 / .05)"`; raised/sheets `0 12px 32px rgb(28 25 23 / .14)`. Dark: no shadows — step surfaces `#111110 → #1B1A18 → #252320`. Never legacy `shadowColor`/`elevation`.

### 2.6 Icons & imagery

- Single `AppIcon` wrapper: SF Symbols iOS, Material symbols Android, mapped name pairs. No emoji glyphs in UI.
- Tabs: native `NativeTabs` icons. Spike `sf` + Android `drawable`; if Android drawables impractical without native edits, keep template PNG sets for Android and SF Symbols for iOS. Update spec 00 / D39k accordingly.
- Category presets: curated 24-icon set (SF + Material pair) + 10-colour palette using chart tokens.
- No large illustration set. Empty states = soft tinted glyph tile + one sentence + one action. Brand mark = simple monogram/wordmark "حسابک" concept.

### 2.7 Motion & haptics

- Durations 120 / 200 / 280 / 380 ms. Springs: FAB→sheet (`stiffness 240, damping 20`), period thumb, budget bar width 380–450 ms cubic-out.
- Animate: sheet presentation, pressed feedback (buttons scale 0.97; rows highlight), period thumb, budget bars, chart bars once on mount (40 ms stagger), row removal.
- Do not animate: list scroll entrances, repeated tab switches, count-ups on every number, infinite shimmer over balances, chart reveal on every focus.
- Reduce motion: transforms/springs → ≤100 ms opacity; state still visible.
- Haptics (install `expo-haptics` via `expo install`): selection on period/type change, light impact on FAB/save, success on Record payment, warning on over-budget. Never sole signal.

---

## 3. Navigation & component strategy

### Navigation
- Keep 5 tabs: **Home, Expenses, Incomes, Analysis, Settings**. NativeTabs only. No raised center tab, no custom pill tab bar.
- Use native stack headers/large titles wherever a stack owns the screen. **Amend spec 00:** remove "hand-rolled tab titles/headers" convention; revisit "no nested tab stacks" so each tab root can carry native header config or root stack shows headers for tab routes.
- Detail routes: native stack header, translated title, back. Forms (`transactions/new`, `[id]`, budgets, recurring, jobs): routes presented as native `formSheet`/modal — not custom centered dialogs.
- Short action sheets (quick-add chooser, mark-paid, export, filters): `@expo/ui` `BottomSheet` (with `RNHostView` for RN content) or route form sheet — pick after spike.
- Consequential confirmations: native alert naming the item and side effects. Routine success: dismiss + toast + haptic; never a confirmation alert.

### Quick-add model (amends spec 08 layout note)
- **Home:** iOS header `+` toolbar button; Android extended FAB. Opens **Quick add** sheet: three 64-pt rows — Expense (first/default), Income, Transfer — each with semantic icon tile. Expense opens amount form directly.
- **Expenses tab:** direct Add expense trigger (iOS header `+`, Android FAB). **Incomes tab:** direct Add income trigger.
- FAB bottom-trailing (logical end; bottom-left in RTL), 16 above tab bar; scroll content bottom padding ≥ 96 so it never covers last row. No quick-add on Analysis/Settings.

### Component inventory (`src/components/ui` + shared)

`AppText`, `Button` (primary/secondary/ghost/destructive; sm/md/lg; loading), `IconButton`, `TextField`, `AmountInput`, `Card` (surface only), `ListGroup` / `ListRow` (hairline separators, 56-pt min), `SectionHeader`, `SegmentedControl`, `Chip`, `Badge`, `ProgressBar`, `AmountText`, `AppIcon`, `BottomSheet` wrapper, `DatePickerSheet`, `EmptyState`, `ErrorState`, `Skeleton`, `Toast/Snackbar`, `PeriodSwitcher`, `TransactionRow`, `BudgetProgressRow`, `DueRow`, `AccountRow`, `FilterSheet`.

Stack rules:
- Keep **NativeWind + gluestack-ui** as styling base; rework existing Button/Input/Text/Card variants to token contract (current `h-9`/`rounded-md` buttons are below 44-pt and off-brand).
- Use **`@expo/ui` universal** where native behaviour matters: BottomSheet, Switch (settings toggles), Picker (calendar year/month/day wheels), possibly Menu. Every `@expo/ui` tree wrapped in `Host`.
- **Spike gate before primitives freeze:** BottomSheet + `RNHostView` with keyboard, RTL, 200% scaling, dark mode, VoiceOver/TalkBack; same for universal Switch inside grouped rows. Fallback: RN modal route sheet + `@expo/ui` picker wheels only.
- Charts: `react-native-chart-kit/v2` wrapper only (D28): `withShadow={false}`, zero baseline, horizontal gridlines only (≤3), transparent background, 11-pt muted labels, compact locale formatter.
- Dates: shared calendar-aware `DatePickerSheet` with three `@expo/ui` Pickers (year/month/day) + Today + Done; future days disabled.

---

## 4. Screen blueprints

### 4.1 Onboarding — amend spec 01: 4 steps → 2 screens, ≤ 60 s

**Screen 1 — Preferences:** privacy line "No account. Your data stays on this device." Language cards (فارسی / English, check not colour-only). Calendar segmented Jalali/Gregorian prefilled from language, with live sample date. Currency confirmation row: "Toman — Rial display available later in Settings."

**Screen 2 — First account:** optional display name; account name; type segmented Cash / Bank / Card; opening balance amount input with Toman suffix; primary "Start using Hesabak".

- Progress "1 of 2"; back preserves draft; draft persisted (`hesabak:v1:onboarding-draft`) and resumes.
- Direction flip: show restart prompt at step boundary with explanation; persisted draft resumes at next step after relaunch. If `expo-updates` not approved, "Close and reopen" copy.
- Completion → empty Home with one dismissible first-run card: "Record your first expense" (no fake data).

### 4.2 Home dashboard — keep D22 section order, compress into 4 bands

1. **Hero band:** greeting + total balance (display, tabular, muted "تومان"); negative = minus + down icon + text label + tinted border; active accounts as grouped rows inside/below hero (type icon, name, balance). No archived accounts.
2. **Period band:** Day/Week/Month segmented (default Month) + income / expense / net figures. Income = `+`/up arrow/income color; expense = `−`/down arrow/expense color; net emphasized. Unit shown once, rows omit unit.
3. **Plan & due band:** budget progress rows (overall + up to 2 category budgets; status text + icon + colour + remaining); "Set a budget" link when none. Due in next 7 days: grouped Overdue / Today / Upcoming rows with translated date + day count, bound account, amount, `Mark paid` button ≥44 pt. Debt summary two rows (owed by me / owed to me). Hairlines + section headers, not separate cards.
4. **Recent band:** last 5 transactions using shared `TransactionRow`; "See all" link; quick-add triggers.

Only hero + chart containers use Card surface. Loading = skeleton mirroring bands; empty = zero totals + first-expense card; error = translated message + Retry. Pull-to-refresh. Mark-paid success → toast + haptic + refreshed selectors (no success alert).

### 4.3 Add / edit transaction

- Amount-first sheet: large amount field autofocused, numeric keypad, muted Toman suffix; validation inline.
- Type switch only when entered from generic Quick add (Expense / Income / Transfer). Adjustment only from account detail.
- Account row → picker sheet (active accounts). Category = frequent/recent chips first + "All categories" picker sheet; optional "No category"; archived category shown as marker only when editing existing value.
- Date row default today → `DatePickerSheet`; future blocked.
- Note optional, multiline, 280 max.
- Sticky footer Save above keyboard (`react-native-keyboard-controller` or keyboard-aware scroll; `keyboardShouldPersistTaps="handled"`); button shows pending spinner, blocks double save; failure keeps input + inline/error banner with live region.
- Transfer: From / To rows + swap icon, same amount/date/note; source ≠ destination inline error.
- Edit mode: Delete destructive row at bottom → native alert naming item + exact consequence (both transfer legs / recurring revert / salary not re-posted).

### 4.4 Expenses & Incomes tabs

Native title. Top section: due items (payable on Expenses, receivable on Incomes) with Mark paid; Incomes adds upcoming salary hint row (clearly informational, non-counting) and Jobs entry row.

Below: period switcher with prev/next + period label (canonical calendar); filter button → filter sheet; active filters shown as removable chips. List grouped by day with sticky date header + daily total. Row: 40-pt category icon tile, title/category, account + note preview, signed tabular amount. Empty state = glyph + one sentence + Add expense/income. Loading skeleton rows; error with Retry; pull-to-refresh.

### 4.5 Mark-paid sheet & recurring rules

Sheet: rule title, occurrence date, amount prefilled (editable for bills), fixed account row read-only (D32), settlement date default today, category display (archived marker when needed), optional note. Debt: principal + interest fields with remaining principal helper; validation inline. Primary **Record payment**; pending state; errors keep sheet open. Success closes sheet, toast, pointer advances, Home/lists refresh.

Rule index: grouped active rules with status chips (overdue/due/upcoming/paused/completed) + archived section. Rule detail: summary card, primary Mark paid only when due/overdue, secondary actions (Pause/Resume, Edit, Archive, Delete if eligible) in overflow/menu; generated history list.

### 4.6 Budgets

Rows: scope/category, period chip, `spent / limit`, progress bar (8 pt, rounded), status label + icon: ok (primary/income tone), at-limit (warning), over-budget (expense/over) — never colour only; remaining or overspent amount. Archived section with marker. Add/edit form sheet: scope segmented, category picker (active expense only), period segmented, amount input; duplicate error inline.

### 4.7 Jobs

List: active jobs grouped; row = kind badge, title/employer, rate formatted, next payday/upcoming hint or project paid/total progress; inactive/completed section. Detail: summary + kind-specific primary action (Log hours / Post payment), postings history list; overflow: Pause/Activate, Edit, Mark complete, Delete when no postings. Hour log form shows live computed preview.

### 4.8 Accounts & Categories

Accounts: active grouped rows with type icon + balance (negative distinct), archived section, Add account. Account detail: hero balance, info rows (opening balance with locked hint once transactions exist), actions (Adjustment, Edit, Archive/Unarchive, Delete when eligible), grouped history using `TransactionRow`. Archive warning alert lists paused rules/jobs.

Categories: Expense/Income segment; rows with icon tile + colour swatch + name (seeded translated, custom literal) + archived marker; archived subsection. Add/edit form with icon preset grid + colour preset grid.

### 4.9 Analysis

Native title + Week/Month segmented. Period KPI row: income, expense, net (formatted, signed cues). Trend card: grouped bars for 6 canonical periods, zero baseline, income/expense tokens + direct legend labels, compact axis. Category breakdown: horizontal bars sorted spent desc, top 6 + Other (neutral), each row also shows name, formatted amount, percent; no pie/donut. RTL: chronological start at reading-start side (right in RTL), bars grow from start; chart internals may stay LTR with reversed presentation data. Empty states for both charts; textual alternative list always rendered; chart wrapper carries one-sentence `accessibilityLabel`. Chart bars animate once unless Reduce Motion.

### 4.10 Settings, app lock, export

Grouped native-style list sections (no cards per row):
- **Profile:** initial avatar + name row → edit sheet (1–40, validation).
- **Appearance:** theme segmented (System/Light/Dark), font size segmented + live sample, language, currency display Toman/Rial with helper "Display only — amounts are entered in Toman".
- **Security:** App lock switch + subtitle explaining cold start and 60-second background lock; unavailable hardware → translated explanation, stays off.
- **Data:** Accounts, Categories, Budgets, Recurring rules, Export backup rows with leading icon tile + trailing chevron.
- **About:** name, version, "Your data stays on this device. No account, no network."

Lock screen: opaque canvas over app content (no balances visible), brand mark, "Hesabak is locked", short explanation, primary Unlock, Cancel keeps locked, retry hint on failure. Export sheet: JSON / CSV option rows, "Amounts are in Toman" note, pending state, inline error; share sheet dismissal is not an error. Toast component instead of custom snackbars per screen.

### 4.11 Four-state contract (all data screens)

- **Loading:** skeleton matching layout for first load; never show empty first.
- **Empty:** glyph + one sentence + one next action.
- **Error:** translated message + Retry; preserve existing content on refresh failure.
- **Content + refresh:** pull-to-refresh; stale content stays until new data resolves.

---

## 5. Persian / RTL requirements

- Logical utilities only (`ms/me/ps/pe/start/end/text-start`); never physical margins/left-right.
- Mirror directional icons only (back, chevrons, swap, send). Never mirror logos, clocks, media controls, numbers, charts' numeric order.
- Persian digits via `Intl` for display; parse all digit forms on input. Never Arabic-Indic `٠١٢` or Latin digits inside `fa` values.
- Vazirmatn everywhere; no letter-spacing/uppercase; preserve ZWNJ; Persian ی/ک (not Arabic ي/ك) in dictionary and fixtures.
- Jalali calendar labels/months/weekdays; week starts Saturday; weekend Thu–Fri awareness in copy only (no logic beyond canonical calendar).
- Charts: RTL reading order as above; axis numerals never reversed; compact labels use locale digits.
- Mixed Latin tokens (brand "Hesabak", URLs) isolated in bidi text; no Latin punctuation in Persian sentences.
- Direction restart: applied at launch only (`I18nManager.forceRTL` + `allowRTL`); prompt with explanation, draft preserved. Never flip live.

---

## 6. Accessibility gates (per screen, not deferred)

- Every control: role, translated label when icon-only, state (`selected`, `disabled`, `busy`, `checked`); icon buttons labelled; rows grouped with full-value labels.
- Touch targets ≥ 44×44 pt iOS / 48×48 dp Android, spaced ≥ 8 pt.
- Contrast: text ≥ 4.5:1, large ≥ 3:1, UI borders/icons ≥ 3:1 light + dark (token tests enforce).
- Meaning never colour-only: sign + arrow + label for money; status text + icon for budgets, overdue, archived; check icon for selection.
- Text scales OS 200% × app large with no clipping. Verify 320-pt width and longest Persian fixture strings.
- Forms: visible labels (not placeholder-only), errors attached to fields + announced via live region, results announced.
- Charts: label summary + textual alternative.
- Motion: Reduce Motion honoured; no essential info only animated.
- Screen-reader pass: one VoiceOver or TalkBack traversal per feature, recorded in PR.

---

## 7. Implementation plan in repo

New branch before `feature/appearance`: **`feature/design-foundation`**.

| Phase | Scope | Gate |
|---|---|---|
| 0. Design foundation | Tokens in `global.css`, `theme/native-colors.ts`, parity/contrast tests; Vazirmatn + license; AppIcon wrapper; primitives (`Button`, `TextField`, `AmountInput`, `Card`, `ListRow`, `SectionHeader`, `SegmentedControl`, `ProgressBar`, `EmptyState`/`ErrorState`/`Skeleton`, `Toast`); native header/tab shell; replace Expo splash/animated icon; `@expo/ui` spike (BottomSheet/Switch/Picker) | Typecheck, lint, tests, token parity, a11y role tests, iOS + Android spike screenshots RTL/LTR, light/dark, 200% |
| 1. `feature/appearance` | Theme/font/language/Rial controls using final primitives + lock-ready provider; restart prompt | Per spec 02 + 200% matrix |
| 2. `feature/finance-core` | Accounts + Categories screens using blueprints | Per spec 03 |
| 3. `feature/onboarding` | 2-screen flow per amended spec 01, direction restart handling | Per updated spec 01 |
| 4. `feature/transactions` | Amount-first form sheet, date picker, transaction rows, lists, filters, delete alert | Per spec 04 + Maestro add-expense |
| 5. `feature/jobs` | Jobs list/detail/forms, salary hint, hours preview | Per spec 05 |
| 6. `feature/recurring` | Rule screens, Mark-paid sheet, due rows | Per spec 06 |
| 7. `feature/budgets` | Budget rows/form/status | Per spec 07 |
| 8. `feature/dashboard` | Home blueprint, platform quick-add, empty first-run card | Per spec 08 + Maestro add-expense E2E |
| 9. `feature/analysis` | Chart wrapper styling, charts, textual alternatives | Per spec 09 |
| 10. `feature/settings-export` | Settings groups, lock screen, export sheet | Per specs 10–11 |
| 11. `feature/e2e` | Maestro flows, device matrix, screen-reader passes, polish | Spec 12 + usability test |

Doc updates needed at foundation start:
- Add `docs/DESIGN_SYSTEM.md` (tokens, typography, components, motion, copy voice).
- Amend: `specs/00` (native headers; icon strategy), `specs/01` (2-screen onboarding), `specs/02` (token source), `specs/08` (platform triggers; compact visual bands; same section order), `LOCALIZATION.md` (chart RTL order).
- Add decision entries: visual direction, onboarding compression, quick-add placement, token governance, `@expo/ui` usage, native header/nav policy.

Out of scope: no new features; auth screens stay unmounted and unstyled; no custom onboarding carousel; no extra chart types; no cloud/sync.

---

## 8. Verification

**Automated**
- Token parity CSS ↔ TS; contrast ratios for all text/surface pairs.
- Component tests: roles/labels/states, loading/empty/error branches, 200%-safe layout not asserted via styles.
- Existing Jest/Maestro gates unchanged; ACs updated where specs amended.

**Manual device matrix per feature**
iOS + Android; 320 pt width; 200% OS + app `large`; RTL/LTR; light/dark; Reduce Motion; screen reader traversal; keyboard-open form check; long Persian strings; large Rial-sized amounts; negative balances; light-mode and dark-mode screenshots in PR.

**Usability test plan (6 users, 45 min, moderated)**
| Task | Success criterion |
|---|---|
| T1 Fresh start | Reaches Home ≤ 60 s; understands local-only privacy; no help |
| T2 Record + edit + delete expense | Amount focused; done ≤ 30 s; correct default account/today; specific delete alert |
| T3 Mark due bill paid | ≤ 3 taps from Home due row; fixed account + date clear; balance/budget update; no success dialog |
| T4 Review money | Correct budget status, largest category, 6-period trend; Week/Month toggle works without chart-only reliance |
| T5 Personalize | Language switch + restart understood; Rial helper clarifies display-only; lock returns from background; export found |

Pass bar: ≥ 80% task success, zero critical errors, SEQ ≥ 5.5/7; any Persian glyph/digit/RTL mirroring defect = blocker.

**Screen definition of done:** hierarchy obvious first; spacing groups related items; all four states; RTL/LTR; light/dark; 200% scale; AA contrast; 44/48 targets; no hardcoded hex; loading never clips; primary action reachable with keyboard open; screen-reader pass recorded.

---

## Open risks

1. **`@expo/ui` universal compatibility:** BottomSheet/Switch/Picker inside RTL + RTL keyboard + 200% + RN content needs spike; fallback ready.
2. **Android native tab icons:** `drawable` prop vs template PNG sets; spike before deleting assets.
3. **RTL restart:** without `expo-updates`, restart is manual close/reopen. If smoother restart wanted, approve adding `expo-updates` (changes native build config).
4. **`react-native-chart-kit` RTL/styling limits:** wrapper owns colors/labels/reversal; textual alternative always present.

---

**Next step:** approve this plan, then switch out of Plan mode to implement `feature/design-foundation` first. No files changed in this session.
