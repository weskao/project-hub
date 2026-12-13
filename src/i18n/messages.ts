// A locale is one JSON file in ./locales plus one line here and its code in site.locales.
import en from './locales/en.json' with { type: 'json' }
import zhTW from './locales/zh-TW.json' with { type: 'json' }

export const messages = { 'zh-TW': zhTW, en }
