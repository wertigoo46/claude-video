# Menantu Yang Dihina, Episod 3: references for the sets

What I looked up, where, and what went into `kit3.js`.

**About the photos.** I tried to download and view reference photos again this session, but couldn't:
- Wikimedia Commons answered 429 (rate limited) on every request.
- The Openverse API was throttled ("available in 68062 seconds").
- Unsplash serves an anti-bot page.
- thestar.com.my, recommend.my and atap.co are blocked by this environment's network.

So the details below come from the reference pages' text and product and museum captions.

## Mak's house at night, in the rain (cold open and ending)

| Looked up | Source | What I took |
|---|---|---|
| Malaysian single-storey terrace front, car porch, gate | thestar.com.my and recommend.my terrace-house pages (search results text) | The look of the house front: a tiled roof, a car porch with a slab over it, and a low fence wall with a grille on top. Behind the wall, a sliding grille gate (here slid open along the fence). Also a grille door in front of the wooden door, window grilles, and the green council wheelie bin by the gate. |
| Night street, rain, a car splashing a pedestrian | tvtropes "Roadside Wave"; Unsplash photo pages fSBYj0VMNd4, F7GvEgPyHPw, vmazbtr5uGc (titles and captions) | The street: an orange sodium lamp, a wet glossy road with puddles reflecting the lamps, and rain streaks catching the light. In the gag, the car's near wheel hits a puddle beside the walker and throws a sheet of water over him. This became `rainSys()`, `puddle()`, `streetLamp()` and `splashSys()`. |
| Porch details | (general Malaysian terrace-house pages above) | Porch dressing: a shoe rack with selipar, a potted bougainvillea, a plastic chair, the aircond compressor, the house number, a red letterbox, and Mak's red car parked in the porch. |

## The bank

| Looked up | Source | What I took |
|---|---|---|
| Malaysian bank branches: counters and queue systems | Tabung Haji digital queue (newswav.com); RHB e-ticketing (businesstoday.com.my); Hong Leong Bank branch revamp (euromoney.com); a bank QMS write-up (portfolio-nqf.pages.dev/projects/qms) | The counter: a long counter with glass partitions, numbered windows, and a red LED queue display ("1001 → 3"). Also a ticket kiosk, rows of waiting chairs, brochure racks and plants. Staff are in uniform. This became `bankIn()`, `queueDisplay()`, and the officer in a teal top with a navy tudung. |
| Branch exterior at opening time | BSN VTM and OCBC branch pages (earlier search, text) | The exterior: a roller shutter half up before opening, a "Waktu Operasi" plaque, the ATM lobby beside the door, and the bank's name over the glass. This became `bankOut()`. The bank is fictional ("Bank Nusantara"), not a real brand. |

## Mak's dining room in the afternoon

| Looked up | Source | What I took |
|---|---|---|
| Tudung saji | https://www.roots.gov.sg/collection-landing/listing/1078315 · https://fmtv5.freemalaysiatoday.com/category/leisure/2023/03/24/talented-mom-daughter-weave-exquisite-tudung-saji · https://productnation.co/my-bm/28209/tudung-saji-viral-malaysia/ | A colourful conical food cover with coloured bands. It sits over the lauk on the table. Became `tudungSaji()`. |
| Almari hiasan / almari pinggan | https://www.Wikipedia.com/wiki/China_cabinet · https://www.mudah.my/solid-kayu-jati-display-cabinet-almari-pinggan-115400546.htm · https://www.carousell.com.my/almari-antik/q/ | A dark wooden display cabinet with glass doors and shelves of plates set on edge and glasses. Every Malay family hall has one. Became `almariHiasan()`. |
| Malay family dining (hidang) | bernama and thestar communal-dining pages (earlier search, text) | The table: rice from a steel pot, ayam masak merah, sayur and sambal in small dishes, a jug of sirap with glasses, and the plate in front of each diner. Also lace curtains, a plastic flower vase, the khat frame, the wall clock and calendar, and a red rug by the sofa set with lace doilies. |

## Paper and screens
- The fake bank letter ("Notis Tuntutan Hutang", with a SEGERA stamp) is made in the style of a bank demand letter.
- The share-transfer photo shows "Surat Pindah Milik Saham, 51%" in Arif's gallery.
- Izzah's midnight message is a messaging-app chat in dark mode.

All of these are drawn on canvas.
