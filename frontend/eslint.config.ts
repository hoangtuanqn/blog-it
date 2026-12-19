import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

// Next đã nạp sẵn plugin jsx-a11y nhưng chỉ bật vài rule; lấy bộ recommended từ chính plugin đó
const a11yPlugin = nextVitals.map((config) => config.plugins?.['jsx-a11y']).find(Boolean) as unknown as {
  flatConfigs: { recommended: { rules: Record<string, 'error'> } };
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      ...a11yPlugin.flatConfigs.recommended.rules,
      // báo nhầm trên mẫu đang dùng: bấm nền <dialog> để đóng (Esc đã có sẵn), autoFocus khi người dùng vừa mở ô nhập
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
      'jsx-a11y/no-static-element-interactions': 'off',
      'jsx-a11y/no-autofocus': 'off',
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);

export default eslintConfig;
