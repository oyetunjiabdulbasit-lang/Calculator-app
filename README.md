# Calculator App

A clean, responsive calculator built with plain **HTML, CSS and JavaScript**. It has a dark and a light theme, works with touch and keyboard, and can be installed on a phone like a normal app , even offline.

![Calculator screenshot](icons/calculator-images/calculator-DarkMode.png) 

![Calculator screenshot](icons/calculator-images/calculator-LightMode.png)


## Features

- Addition, subtraction, multiplication and division
- Clear (`C`), plus/minus (`+/-`), percent (`%`) and backspace
- Chained operations (`5 + 3 +` works out `8` first)
- Expression line above the result (for example `4,900 + 15,910`)
- Thousands separators and automatic font shrinking for long numbers
- Division by zero is handled with a clear message
- Floating point fix (`0.1 + 0.2` shows `0.3`)
- Dark / light theme toggle (remembered between visits)
- Full keyboard support
- Responsive: fills the screen on phones, centered card on larger screens, landscape friendly
- Installable and works offline

 


## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0` to `9` | Enter digits |
| `.` | Decimal point |
| `+` `-` `*` `/` | Operators |
| `Enter` or `=` | Equals |
| `Backspace` | Delete last digit |
| `Esc` | Clear everything |
| `%` | Percent |

## Install on your phone


1. Open the published link in Chrome on Android.
2. Tap the menu (three dots), then **Install app** or **Add to Home screen**.

## Project structure

```
calculator-app/
├── index.html            # page markup
├── style.css             # styles, themes and responsive rules
├── script.js             # calculator logic
├── manifest.webmanifest  # PWA manifest
├── sw.js                 # service worker (offline cache)
├── icons/                # app icons
└── README.md
```

## How it works

`script.js` keeps a small amount of state: the number being typed, the stored left-hand value, the pending operator and a flag saying whether the next digit starts a new number. Each button press calls one function (`inputNumber`, `chooseOperator`, `equals`, `percent`, `negate`, `backspace`, `clearAll`), which updates the state and redraws the display.

## Design

The look is based on a soft, glossy calculator design with orange operator keys, in both a dark and a light version.
