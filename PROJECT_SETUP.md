# Church App — React Native (Expo) Setup Guide

## 1. Create Project
```bash
npx create-expo-app@latest church-app --template blank-typescript
cd church-app
```

## 2. Install Dependencies

### Navigation
```bash
npx expo install expo-router expo-linking expo-constants expo-status-bar react-native-safe-area-context react-native-screens react-native-gesture-handler
```

### UI & Styling
```bash
npx expo install nativewind tailwindcss react-native-reanimated
```

### Data Fetching
```bash
npm install @tanstack/react-query axios
```

### State Management
```bash
npm install @reduxjs/toolkit react-redux
```

### Auth & Storage
```bash
npx expo install expo-secure-store
```

### Church Features
```bash
npx expo install expo-camera expo-notifications expo-image-picker expo-font
npm install react-native-qrcode-svg react-native-svg
```

### i18n
```bash
npm install i18next react-i18next expo-localization
```

### Forms & Validation
```bash
npm install react-hook-form zod @hookform/resolvers
```

### Icons
```bash
npm install @expo/vector-icons
```

## 3. Project Structure
```
src/
├── app/                          # Expo Router (file-based routing)
│   ├── _layout.tsx               # Root layout (providers)
│   ├── (auth)/
│   │   ├── _layout.tsx           # Auth layout (no tabs)
│   │   ├── login.tsx             # → features/auth/screens
│   │   └── register.tsx          # → features/auth/screens
│   ├── (tabs)/
│   │   ├── _layout.tsx           # Tab navigator layout
│   │   ├── index.tsx             # Home → features/home/screens
│   │   ├── members.tsx           # Members → features/members/screens
│   │   ├── qr-scanner.tsx        # QR → features/qr/screens
│   │   └── profile.tsx           # Profile → features/profile/screens
│   └── (admin)/
│       ├── _layout.tsx           # Admin stack layout
│       ├── dashboard.tsx         # → features/admin/screens
│       └── manage-members.tsx    # → features/admin/screens
│
├── features/                     # Feature modules
│   ├── auth/
│   │   ├── screens/
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── components/
│   │   │   └── LoginForm.tsx
│   │   ├── hooks/
│   │   │   └── useAuth.ts
│   │   ├── services/
│   │   │   └── auth.service.ts
│   │   ├── store/
│   │   │   └── auth.slice.ts
│   │   ├── types/
│   │   │   └── auth.types.ts
│   │   └── validation/
│   │       └── auth.validation.ts
│   │
│   ├── home/
│   │   ├── screens/
│   │   │   └── HomeScreen.tsx
│   │   └── components/
│   │       └── DailyVerse.tsx
│   │
│   ├── members/
│   │   ├── screens/
│   │   │   └── MembersScreen.tsx
│   │   ├── services/
│   │   │   └── members.service.ts
│   │   ├── hooks/
│   │   │   └── useMembers.ts
│   │   └── types/
│   │       └── members.types.ts
│   │
│   ├── qr/
│   │   ├── screens/
│   │   │   └── QrScannerScreen.tsx
│   │   └── components/
│   │       ├── QrScanner.tsx
│   │       └── QrGenerator.tsx
│   │
│   ├── profile/
│   │   ├── screens/
│   │   │   └── ProfileScreen.tsx
│   │   └── components/
│   │       └── OrgQrCode.tsx
│   │
│   └── admin/
│       ├── screens/
│       │   ├── DashboardScreen.tsx
│       │   └── ManageMembersScreen.tsx
│       └── components/
│
├── shared/
│   ├── components/               # Reusable UI
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   └── LoadingSpinner.tsx
│   │
│   ├── lib/
│   │   ├── axios/
│   │   │   └── axios.instance.ts # API client (same interceptor pattern)
│   │   ├── rtk/
│   │   │   ├── store.ts          # configureStore
│   │   │   └── hooks.ts          # useAppDispatch, useAppSelector
│   │   ├── query/
│   │   │   └── queryClient.ts    # TanStack Query client
│   │   └── secure-store/
│   │       └── token.service.ts  # JWT token storage
│   │
│   ├── providers/
│   │   └── Providers.tsx         # Redux + Query + i18n providers
│   │
│   ├── hooks/
│   │   ├── useColorScheme.ts
│   │   └── useNotifications.ts
│   │
│   ├── i18n/
│   │   ├── i18n.config.ts
│   │   ├── ar.json
│   │   └── en.json
│   │
│   ├── constants/
│   │   ├── colors.ts
│   │   └── api.ts                # API base URL + endpoints
│   │
│   └── types/
│       └── api.types.ts          # Shared API response types
│
├── assets/
│   ├── fonts/
│   └── images/
│
└── app.json                      # Expo config
```
