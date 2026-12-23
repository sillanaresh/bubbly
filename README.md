# Bubbly

**A tiny floating companion for your Mac.**

Bubbly lives on your desktop as a soft, playful little presence. It floats while you work, reacts when you click it, keeps you company, and opens into a lightweight chat assistant when you need a quick answer.

It is not trying to become another full-screen productivity app. Bubbly is meant to feel like something small, alive, and useful that quietly belongs on your screen.

## Product Demo

Meet Bubbly at [bubbly.nareshsilla.com](https://bubbly.nareshsilla.com). It floats on the page as it does on a Mac.

[![Bubbly floating on a Mac desktop](web/assets/desktop.jpg)](web/assets/desktop.mp4)

## Why Bubbly Exists

Most desktop tools are either serious utilities or distracting toys. Bubbly sits between those worlds.

It gives your Mac a little personality without taking over your workspace. It can be calm when you want focus, playful when you want a break, and helpful when you want to ask something quickly.

The idea is simple: your assistant should not always need to live inside a tab, sidebar, or giant app window. Sometimes it can just be a tiny bubble floating beside you.

## The Experience

Bubbly appears as a floating bubble on your desktop. It gently breathes, blinks, bobs, and wanders around the screen. You can drag it anywhere, pause it, hide it, change how it looks, or let it quietly drift while you work.

Clicking Bubbly gives a small bounce and bubbly sound. Opening chat pins Bubbly in place and shows a compact floating chat window beside it. Closing chat lets Bubbly return to wandering.

Everything is intentionally small and lightweight. Bubbly should feel present, not demanding.

## Chat With Bubbly

Bubbly includes a small chat panel for quick questions, ideas, and friendly back-and-forth.

Bubbly Free gives casual access with up to 50 free messages a day.

Bubbly is designed to answer as itself. If you ask who it is, it should say it is Bubbly, not some random model name.

## Feature Modes

Bubbly can change how much it brings onto the screen.

- **Carefree**: just Bubbly floating around, with no extra action icons.
- **Chatty**: Bubbly shows only the chat button.
- **Playtime**: Bubbly shows playful desktop effects like rain, clouds, butterflies, cannon bursts, and sparkles.
- **Bubbly Max**: chat plus every playful effect.

This keeps the app flexible. Some people may want only a calm desktop pet. Others may want the full playful version.

## Playful Effects

Bubbly can trigger short desktop animations from buttons around the bubble.

- **Rain** brings raindrops across the desktop.
- **Clouds** creates soft drifting clouds.
- **Butterflies** sends light floating shapes upward.
- **Cannon** bursts colorful particles across the screen.
- **Sparkles** adds a quick glitter moment.

These effects are meant to be brief and delightful, not permanent decorations.

## Customization

Bubbly can be tuned to feel more personal.

- **Themes** change the color palette.
- **Moods** change the expression and animation feel.
- **Characters** change who stays with you: Bubbly, Cat, or Dog.
- **Sounds** change the click reaction.
- **Volume** controls how noticeable the sound is.
- **Smart Positioning** helps Bubbly avoid common active app controls.

The goal is not endless settings. The goal is enough personality that Bubbly feels like yours.

## Privacy And Control

Bubbly is local-first in spirit.

Its position, theme, mood, sounds, feature mode, and other preferences stay on the Mac. Chat only uses the network when a message is sent.

Advanced model selection is planned for later. For now, Bubbly keeps chat simple with Bubbly Free.

## Sharing Bubbly

Bubbly is currently an early Mac app shared through a DMG.

Download it from [bubbly.nareshsilla.com/download](https://bubbly.nareshsilla.com/download/). It needs a Mac with Apple silicon and macOS 14 or later.

Because this is an early friend build, Bubbly is not Apple-notarized yet. Apple notarization requires an Apple Developer account, which costs about $99/year, and Bubbly is not using that paid account yet.

That means macOS may warn that it cannot verify the app. If you see **"Bubbly" Not Opened**, click **Done**. Then open **System Settings** → **Privacy & Security**, scroll to **Security**, and click **Open Anyway** for Bubbly. If asked again, click **Open**.

Do not choose **Move to Bin**.

## Current Status

Bubbly is still early, but already includes:

- floating desktop bubble
- gentle wandering
- breathing, blinking, bobbing, and click bounce
- themes, moods, and characters
- bubbly click sounds
- menu bar controls
- compact chat panel
- Bubbly Free chat
- playful desktop effects
- DMG packaging for sharing

## The Website

`web/` is a plain site with no build step. `python3 -m http.server --directory web` runs it.

- `bubbly.js` draws and moves Bubbly with the same numbers as the app: the drawing follows `BubbleView.swift`, the wandering `FloatingBubbleController.swift`, and the sounds `BubbleSoundPlayer.swift`. When one of those changes in the app, change it here too.
- `effects.js` is the rain, clouds, butterflies, cannon and sparkles from `EffectOverlayView.swift`.
- `page.js` holds the settings, the chat panel, the right-click menu and the rest of the page. The chat on the site has four fixed answers and never calls the server.
- To publish a new version of the app, replace `web/downloads/Bubbly-v1.dmg`.

## Product Direction

Bubbly is becoming a small companion platform for the desktop.

Near-term ideas:

- better effect animations
- richer Bubbly expressions
- cleaner onboarding
- optional advanced model selection
- smoother update flow
- more companion actions around the bubble

Longer term, Bubbly could become a personal assistant that feels native to the desktop instead of trapped inside a browser tab.
