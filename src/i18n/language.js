import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { catalogs, translate } from './catalog.ts';
const LanguageContext = createContext(null);
export function LanguageProvider({ children }) {
    const [locale, setLocale] = useState('en');
    const dir = locale === 'ar' ? 'rtl' : 'ltr';
    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = dir;
    }, [dir, locale]);
    const value = useMemo(() => ({
        locale,
        dir,
        setLocale,
        t: (key, vars) => translate(catalogs[locale], key, vars),
    }), [dir, locale]);
    return _jsx(LanguageContext.Provider, { value: value, children: children });
}
export function useI18n() {
    const value = useContext(LanguageContext);
    if (!value)
        throw new Error('useI18n must be used within LanguageProvider');
    return value;
}
