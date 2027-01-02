# Menantu Yang Dihina: series plan

Malay TikTok drama series, 9:16, 3D Kaz style. Uses the hook formula in CLAUDE.md.

## Characters
- **Izzuddin**: narrator, the menantu. Called **"Din"** in dialogue. The hall manager calls him by his full name, **"Tuan Izzuddin"**.
- **Izzah**: his wife. **The user's rule: Izzah is NOT really evil.** She signed for a reason, such as being forced, tricked or protecting someone. Plant hints (red eyes, guilt), never real malice.
- **Arif**: biras, mak's favourite menantu. Mocks Din.
- **Kak Ira**: Arif's wife, Mak's eldest daughter (Izzah's kakak). Quiet, afraid of Arif. Introduced in Ep4: she knows what Arif did.
- **Mak mertua**: status-conscious. Does NOT secretly know who Din is. The user rejected that concept.

## Look (approved by the user)
- The 3D Kaz toy bodies and heads, with the **simple Driver Grab face** (ink eyes, brows, ball nose, mouth line). The user changed this after Episod 1:
  the DETAIL face did not satisfy. `kit1.js` sets `window.FACEV = 'plain'`, so `detailFace()` keeps the base face (it still provides `faceZ`).
  - Glossy eyes under arched lids with lash lines.
  - Tapered brows; shaped lips for the women; light blush.
  - **Nose A, "kecil kemas"**: sculpted into the head. It is the default (`nose: 'button'`).
- Not the realistic face (rejected) and not the plain ink face.
- Cast builders: `din(1)`, `izzah(1)`, `arif(1)`, `makMertua(1)`. Extras can keep the plain style.
- Hair (approved, option A): the Driver Grab hair model (`hairCap`). Din = `capSidePart` (Haziq's side part),
  Arif = `capSlick` (Firdaus's slicked pompadour). These are the defaults; `window.HAIRV = 'cap'` gives the unused two-block/middle-part caps.
- Skin: Din brightened to 0xbd8a63; Arif warmer Malay sawo matang 0xc99470 (the old 0xe2b48e read Chinese). Approved. `window.SKINV = 'old'` gives the old tones.
- Women's lips (Izzah, Mak), approved: neat tapered pillow lips with a cupid's bow, a fine mouth line, and lips that part around the opening when talking (`detailFace`). Mak's are thinner and less pink.
- Mak has drawn age lines.

## Ep1 (script approved, waiting for the voiceover)
- At the wedding of Din's adik ipar, mak makes Din eat in the kitchen and wear an apron. On the mic, mak thanks Arif for "paying for the hall". Arif mocks Din for selling nasi lemak.
- The hall manager bows to Din: the hall was free on his orders, so why does Arif claim he paid? The hall stands on Din's land.
- Din: "Hentikan kenduri ni." The manager's tablet shows the land changed hands that morning. The new owner is Arif, signed using Din's power of attorney, and only Izzah holds it.
- Cliffhanger: why would his own wife sell his land to the man who humiliates him?

## Ep2 (script written, waiting for the user's OK and the voiceover): `26-menantu-yang-dihina-2/script.txt`
- The user wants viewers furious at Arif and Mak (many insults at Din), and frustrated with Izzah: kind but slow and passive.
- Why Izzah signed (my proposal): Mak told her Din was deep in debt and the land would be seized; Arif had told Mak that. Izzah trusted them and never asked Din.
- Insults: "menumpang je dalam keluarga ni", "Pengurus tu kau bayar berapa… nak berlakon?", "menantu pembawa malu", "Takut kantoi",
  Arif will knock the hall down for parking, Mak tells Izzah to divorce Din "macam Arif". Izzah only says "janganlah cakap kuat-kuat".
- Din lets the kenduri go on (his adik ipar did nothing wrong). Izzah gave the surat kuasa to Arif to keep.
- Cliffhanger: the bank calls that night: RM2 juta out of Din's company account with that surat kuasa. How much more has Izzah given Arif?

## Ep3 (script written, waiting for the voiceover): `27-menantu-yang-dihina-3/script.txt`
- The user wants: a cold open taken from near the end, so viewers wait for it; Mak and Arif's mouths infuriating; a clear, detailed story;
  an ending that makes viewers push for the next episode. About 247 words (~2:05).
- Cold open (flash-forward): night rain, Mak throws Din's bag over the gate ("Rumah ni tak terima menantu penipu!"), plus a promise:
  Arif whispered something worse than the RM2 juta. Both pay off at the end.
- Bank: the RM2 juta went to "Arif Holdings"; the surat kuasa is valid. Din revokes it.
- Mak's house: Arif mocks ("Duit syarikat nasi lemak ke?", "Aku pinjam je… duit keluarga jugak"), Mak backs him ("Berkira sangat!",
  "Dah la miskin… nak tuduh orang mencuri"). Izzah finally asks Arif about the debt (she starts to doubt; Izzah is NOT evil, she is tricked):
  Arif shows a fake bank letter and Mak believes it. Din says he revoked the surat kuasa; Arif: "Lambat, Din. Lambat."
- Mak throws Din out; Izzah obeys "masuk bilik" and watches from the window.
- Cliffhanger: at the gate Arif shows a photo: yesterday Izzah also signed a share transfer, 51% of Din's company. "Isnin ni… aku duduk
  kerusi kau." Arif drives past and splashes Din with a puddle; Mak laughs from the door: "Padan muka! Pengemis!"
- Final hook (user asked for a stronger, more infuriating ending): at midnight Izzah texts "Abang… maafkan Izzah. Esok… Mak suruh Izzah
  sign satu lagi." Satu lagi? The company is gone… what's left? (~255 words, ~2:08.)

## Ep4 (script written, waiting for the voiceover): `29-menantu-yang-dihina-4/script.txt`
- Cold open (flash-forward): Monday, Din's own boardroom, Arif in Din's chair: "halau bekas bos ni keluar!", plus a promise:
  one name in the file Arif throws down. Pays off at the end.
- Continues at Ep3's midnight text: Din calls Izzah; Mak answers: "Jangan kacau anak aku lagi, pengemis!"
- "Satu lagi" answered: next morning, at Mak's (gate locked), Arif and a lawyer get Izzah to sign a divorce claim with harta sepencarian.
  Arif threatens her that Din goes to lokap over the "debt"; she signs three sheets without reading ("sebab nak selamatkan Abang").
  Izzah is still NOT evil: threatened and tricked.
- False relief: Din's lawyer says the court won't grant a divorce without a valid reason… but the share transfer is valid; board meeting Monday.
- Payoff: the file is a police report against Din for pecah amanah RM2 juta, complainant Izzah: the third sheet she signed unread.
- Ending: guards drag Din out, Mak: "kau tidur dalam lokap, pengemis!" Deadline: police call him to the station at 10 am tomorrow.
  Kak Ira is introduced clearly as "Kakak sulung Izzah… isteri Arif" (user: make it clear she is Arif's wife; also show a name chip
  "KAK IRA · ISTERI ARIF" on screen). She stands silent in the kitchen during the signing. Closing hook (user pointed out Arif's wife was missing and that
  "Izzah chose Arif" made no sense, since he is her biras): at midnight Kak Ira texts "Din… jangan pergi balai esok. Aku tahu apa Arif buat."
  What does she know about her own husband? (~305 words, ~2:25.)

## Ep5 (script written, waiting for the voiceover): `30-menantu-yang-dihina-5/script.txt`
- Cold open (flash-forward): at Mak's, Arif holds up Kak Ira's phone ("Isteri aku… jumpa pengemis tu subuh tadi"), Mak slams the table
  ("Ira! Kau pun nak derhaka?!"), plus a promise: Kak Ira kept one thing Arif doesn't know. Pays off at the end.
- Continues at Ep4's midnight text. Subuh, surau car park: Kak Ira (black tudung, looking over her shoulder) says the bank debt letter
  was fake (she saw Arif make it), the RM2 juta paid Arif's own debts, and the plan: Din is remanded at 10 am, and while he's in lokap
  Arif sells the company's shares and runs (user: tie the threat to existing threads so the 6-episode finale stays clear). She shows a photo of Arif printing the fake letter, shakes Din's hand and hurries home.
- False relief: Din's lawyer says the photo can bring the report down… but Kak Ira must send it today. She doesn't answer.
- Mak's house: Arif found her phone, deletes the photos ("Bukti? Dah padam. Macam hidup Din… kosong."), Mak: "Lokap pun terlalu
  mewah untuk dia." Izzah asks "Kak… betul ke?" and obeys "Masuk bilik!" (still slow, not evil; she starts to doubt).
- Payoff: 9:50 at the balai, Din finds a pendrive in his pocket: Kak Ira slipped it into his hand when she shook it.
- Ending: Arif texts "Reman empat hari, Din. Cukup masa aku jual syarikat kau… dan hilang." What's on the pendrive, and can Din open it before the
  lokap door shuts? (~369 words, ~3:00: the user asked for a longer script with many more lines that make viewers furious at Arif and Mak:
  Kak Ira "'Perempuan tak guna' je", Arif snaps her SIM, "Patutnya tidur dalam longkang", Mak "Jangan jadi bodoh macam kakak kau",
  "Mak carikan laki kaya… macam Arif", Mak texts "Baju kau… aku dah bakar", Arif "Kirim salam pada lokap".)
- Ep6 (finale) plan: the pendrive holds Arif's own voice admitting the fake letter; the report collapses, Arif is caught before he
  can sell the shares, the RM2 juta and the company return to Din; Izzah learns she was tricked, apologises, the divorce claim is
  withdrawn; Mak is shamed; Kak Ira is free of Arif; a closing warm beat.

## Extras (orang awam, staff, tetamu): user rule
- Same concept as the main cast: the simple Driver Grab face, Driver Grab hair model (`hairCap`), the same finish.
- Don't copy the main cast 100%. Vary face, hair, skin and clothes by my own taste so every extra looks different.
- Follow each race's own features and dress, using reference photos I find myself:
  - Malay: Malay features and Malay clothing design.
  - Chinese and Indian: their own features and clothing design.
  - Chinese and Indian women: free hair (no tudung), styled as neatly as possible.
- Hair: design my own styles for extras, never the same as any main character's hair (not Haziq side part, Firdaus slick, or the main women's tudung look).
- Main cast stays exactly as approved.


## Sound (user rule after Episod 1)
- Background music that suits each scene, all the way through: one cue per part (e.g. hall / kitchen / reveal), levelled and crossfaded.
  Pick cues with a steady sound (measure tremolo; avoid wobbly pads).
- No "wo wo wo" sounds: no synthesised crowd chatter (gliding voiced blips) and no wobbling noise beds or drones.
