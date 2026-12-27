# Menantu Yang Dihina, Episod 2: references for the sets

What I looked up, where, and what went into `kit2.js`.

**About the photos.** I wanted to download and view the photos in this session, but couldn't:
- Wikimedia Commons and upload.wikimedia.org answered 429 (rate limited) all session.
- The Openverse API was throttled for about 11 hours.
- Unsplash sits behind an anti-bot wall.

So the details below come from the reference pages' text and photo captions, plus the Commons file pages for pelamin photos. Next episode: fetch the photos early, slowly, one request at a time.

## The wedding hall (kenduri at a dewan)

| Looked up | Source | What I took |
|---|---|---|
| Malay wedding customs, the bersanding, the pelamin | https://biblioasia.nlb.gov.sg/vol-17/issue-2/jul-sep-2021/malay-weddings/ · https://eresources.nlb.gov.sg/infopedia/articles/SIP_73_2005-01-25.html · https://www.roots.gov.sg/ich-landing/ich/malay-weddings · https://thesmartlocal.com/read/malay-weddings/amp/ | The pelamin as the stage: a raised dais with two thrones, a flower backdrop and a white-and-gold scheme. Flower troughs along the front edge. The couple seated while guests watch. |
| Pelamin photos (Commons file pages) | Pelamin_Malaysian_Wedding_in_White.jpg, YosriPelamin.jpg, PELAMIN.jpg, Pelamin.jpg on commons.wikimedia.org | A white-and-gold modern pelamin: an arch frame, flower clusters at the corners, a fairy-light curtain behind it. |
| Bunga manggar | https://ecentral.my/bunga-manggar/ | Tinsel palm-blossom poles (gold, red, silver) standing at the entrance. They mean prosperity. Became `bungaManggar()` at the entrance arch. |
| Bunga telur / bunga pahar | https://www.freemalaysiatoday.com/category/leisure/2021/03/04/bunga-telur-symbol-of-fertility-beauty-at-malay-weddings | A bunga telur at each place setting as a door gift (an egg in a small cup on a decorated stick). Became `dressTables()`. |
| Chair covers and table dressing | https://tablechair-rental-malaysia.vercel.app/en/blog/how-to-choose-wedding-chairs-malaysia · https://tablechair-rental-malaysia.vercel.app/en/blog/wedding-table-chair-checklist · https://shopee.sg/blog/wedding-reception-table-decorations-theme/ | White spandex chair covers with a satin sash and bow. Round tables with a satin diamond topper, a table-number card, fan-folded napkins and door gifts. |
| Hotel and dewan wedding set-ups | https://www.hyatt.com/hyatt-regency/ms-MY/kuakt-hyatt-regency-kuantan-resort/weddings · https://www.pressreader.com/malaysia/malaysia-tatler-wedding/20180601/282595968631275 · https://perakweddingexpo.blogspot.com/2013/07/traditional-malay-wedding.html | Ceiling: chiffon swags from a central ring, with fairy lights. Walls: chiffon wall panels over a dark wood dado. A red aisle runner with gold edges. Flower stands every couple of metres along the aisle. LED uplights. A welcome sign on an easel (Walimatul Urus, names and date), a guest-book table, a photo booth with a flower wall, speakers on stands and a mic stand. |
| The kenduri buffet | https://periuk.my/celebrations/kenduri | Chafing dishes in a row with food tent cards, stacked plates, and drink dispensers (sirap and oren). |

## The living rooms (night)

| Looked up | Source | What I took |
|---|---|---|
| Malaysian terrace-house living rooms | https://thestar.com.my/lifestyle/living/2021/06/27/this-20-year-old-malaysian-terrace-house-has-been-remodelled-to-connect-to-the-outdoors · https://thestar.com.my/lifestyle/living/2026/07/26/40yo-malaysian-terrace-house-transforms-into-tropical-home-infused-with-light-and-nature | Floor and walls: tiled floor and plain cream walls. Glass: a sliding glass door to the porch with a steel grille and curtains. Ceiling: a ceiling fan, a split aircond high on the wall, a cove light. Furniture: an L-sofa with batik cushions, a rug, a coffee table, a TV cabinet with the TV. Outside: the porch light, the car in the porch, the gate, the street lamp. |
| Typical home details | (same pages, plus common Malay home dressing) | Din's house: a khat (Bismillah) frame above the TV, the wedding photo on the side wall, a wall clock (11:47), a wall calendar, a side lamp, a mug of teh, tissues and the remote. Arif's house is the dark luxe version: a black sofa, a gloss floor, gold trim, abstract art, a big TV glowing blue and a BMW in the porch. |

## Objects in the story

- **The surat kuasa wakil:** a formal A4 page with a crest, a title, the body text and a signature. Became `suratKuasa()`.
- **The bank screens:** a corporate account alert. It shows the amount in red and white, the method ("Surat Kuasa Wakil"), the time, and a masked payee. Became `bankCallTex()`.
