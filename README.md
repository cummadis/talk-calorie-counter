# Talk Calorie Counter

A small web page that estimates the calories you burn by talking, from your phone's microphone or a recording.

**Live page:** https://cummadis.github.io/talk-calorie-counter/

It is a fun estimate, not a medical or fitness measurement. The science behind the energy cost of speech is thin, and the page says so.

## How to use it

1. Enter your weight. Optionally add sex, age and height for a more personal estimate.
2. First time: tap **Record my normal voice** and read the passage on screen for 30 seconds. Later recordings are compared with it.
3. Tap **Record live** and talk, or choose an audio recording.
4. Optional: enter **Hours** to scale the result to a longer stretch, and choose whether those hours are **my talking** or a **conversation**.
5. Optional: tick **Include resting calories** to see the total, not just the extra from talking.
6. Tap **Save to history** to keep a daily and weekly total, or **Share result** to send it to someone.

### Install it like an app

Open the page on your phone, then:

- **Android (Chrome):** menu, then **Add to home screen** or **Install app**.
- **iPhone (Safari):** Share button, then **Add to Home Screen**.

It then opens full screen with its own icon, and works offline after the first visit.

## The equation

```
extra kcal = 0.25 × L × R × resting kcal per hour × hours spoken
```

| Term | Meaning |
|---|---|
| 0.25 | Extra effort of talking over sitting quietly, in METs: a quarter of your resting burn. |
| resting kcal per hour | Your own resting rate if sex, age and height are set (Mifflin-St Jeor ÷ 24), otherwise 1 kcal per kg of body weight. |
| L | Loudness factor. 1.0 at your normal speaking level. |
| R | Pace factor. 1.0 at your normal syllable rate. |
| hours spoken | Time your voice was actually going, not the length of the conversation. |

A MET is a multiple of resting metabolism. Textbooks set 1 MET at 1 kcal per kg per hour, so without personal details the equation becomes `weight × 0.25 × L × R × hours`.

### Why age, sex and height matter

The textbook MET assumes everyone burns the same at rest per kg of body weight. That value came from a single 70 kg, 40-year-old man, and it overstates resting burn for many people, by about 35% on average in one mixed group (Byrne et al. 2005). The gap is largest in older adults: across 23 studies of people aged 60 and over, average resting oxygen use was 2.7 mL/kg/min against the standard 3.5. The older-adults Compendium now uses 2.7 for that reason.

The speech studies measured talking as an increase over each person's own resting rate. So when sex, age and height are entered, the page applies the 0.25 MET increase to your Mifflin-St Jeor resting rate instead of the textbook one. For example, at 70 kg:

| Person | Resting rate | Talking calories vs textbook |
|---|---|---|
| Man, 30, 178 cm | ~69 kcal/h | about the same |
| Woman, 70, 160 cm | ~50 kcal/h | about 29% lower |

Body composition matters more than age itself. In Byrne et al., fat and lean mass explained 62% of the variation in resting oxygen use, and age 14%. Age shows up partly through muscle loss, which Mifflin-St Jeor captures only roughly.

### Why 0.25 METs

The Compendium of Physical Activities lists energy costs of everyday activities as multiples of resting metabolism (METs).

- A Compendium-based table gives **seated free talking 1.5 METs** and **sitting quietly 1.2 METs**, a gap of 0.3.
- The 2024 Adult Compendium rates **sitting meetings with talking at 1.3 METs**, a smaller gap.

0.25 sits between these. It is uncertain by at least ±50%.

### Why loudness matters (L)

In Russell, Cerny and Stathopoulos (1998), 24 adults read aloud at quiet, comfortable and loud levels while their oxygen use was measured. Energy expenditure rose when speech moved **above or below** the comfortable level, so the curve is U-shaped. Men reading loudly used about 20% more oxygen than at rest.

The page models this as:

- **Louder than normal:** +10% per dB, capped at 2.5×
- **Quieter than normal:** +5% per dB

Loudness is averaged over 2-second windows, so the normal rise and fall of syllables does not count as shouting.

### Why pace matters (R)

Moon and Lindblom (2003) found oxygen use rose when speakers doubled their syllable rate at the same vocal effort.

The page counts syllable-like peaks in the loudness envelope. R is your rate divided by your normal rate, kept between 0.7 and 1.5.

**The per-dB and per-syllable slopes are assumptions.** The studies show the direction of the effect, not a clean figure per dB or per syllable.

### Hours of conversation

People usually know how long a conversation lasted, not how long they themselves were talking. When **Hours of** is set to **conversation**:

```
hours spoken = conversation hours × your share
```

Your share is the percentage you type, otherwise the share of the recording in which your voice was heard, otherwise 45% (for the built-in example). Resting calories, if included, cover the whole conversation, because you are sitting through all of it.

### Resting calories (optional)

When **Include resting calories** is on, the page adds your resting rate (the same one used above) over the same time:

- the hours you entered, or
- the full length of the recording, if hours is empty.

The resting rate comes from one of two sources:

- **Personal:** with sex, age and height set, the Mifflin-St Jeor equation, divided by 24:
  - men: `10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5` kcal per day
  - women: `10 × weight (kg) + 6.25 × height (cm) − 5 × age − 161` kcal per day
- **Default:** without them, 1 kcal per kg per hour (1 MET).

The page shows resting and talking calories on separate lines and their sum.

## How the audio is measured

Everything runs in your browser. **No audio is uploaded or stored.** The page reads loudness every 20 ms and keeps only those numbers.

1. **Background level:** the quietest 10% of the recording.
2. **Peak level:** the typical loudness of your syllable peaks, from your calibration clip or from this recording.
3. **Your speech:** moments within 12 dB of your peak level count as you talking. Quieter voices, such as the other person in a conversation farther from the mic, are left out.
4. **Normal level:** the typical 2-second average of your speech. Loudness is compared against this, using 2-second averages, so the normal rise and fall of syllables does not count as shouting.
5. **Syllables:** peaks in the smoothed loudness at least 3 dB above their surroundings.

Weight, settings, calibration and history are kept in your browser's local storage on that device only. Nothing is sent anywhere. Clearing your browser data clears them.

## Known limits

- Without a calibration clip, each recording is compared with itself, so the loudness factor stays near 1.0.
- Phones apply automatic gain to recordings, which flattens loudness. Live recording turns this off where the browser allows.
- A loud person next to you, or a phone placed between two speakers, will be counted as you.
- Gesturing, standing, laughing and emotional arousal are ignored, though they may burn more than the speech itself.
- One older study found normal-volume speech hard to tell apart from silence.

## Validating the numbers

### Automated tests

`tests/core.test.mjs` runs the same model code the page uses against synthetic loudness tracks and checks that it behaves the way the studies describe:

- silence burns nothing extra
- normal speech costs about 0.25 MET
- calories scale with body weight
- louder and quieter than normal both cost more (the U-shape)
- faster speech costs more
- the loudness factor never passes 2.5
- a quieter, farther voice is not counted as yours
- your normal voice reads as normal even when syllables are peaky
- resting rate falls back to 1 kcal per kg per hour, follows Mifflin-St Jeor when details are given, and falls with age

Run them with Node 20 or newer:

```
node --test tests/core.test.mjs
```

They also run on every push through GitHub Actions.

These tests check that the model is consistent with the evidence. They cannot show that the absolute numbers are right.

### Checking it yourself

1. Save your normal voice.
2. Record 30 seconds each of quiet, normal and loud reading.
3. The loudness factor should read near 1.0 for normal and above 1.0 for both quiet and loud.
4. Record yourself reading the calibration passage once through at your normal pace. It has about 110 syllables, so 110 divided by the seconds it took should be close to the page's syllables per second.

A fitness watch is not a useful comparison: watches estimate calories from heart rate, which barely changes when you talk. The only real check is indirect calorimetry (measuring oxygen use with a lab mask), which is how the studies below were done.

## License

MIT. See [LICENSE](LICENSE).

## Sources

- Ainsworth BE et al. *2024 Adult Compendium of Physical Activities.* https://pacompendium.com/
- Ainsworth BE et al. *Compendium of physical activities: an update of activity codes and MET intensities.* Med Sci Sports Exerc. 2000;32(9 Suppl):S498–504. https://pubmed.ncbi.nlm.nih.gov/10993420/
- MET values for sitting and talking (Compendium codes 07021, 09055): https://pmc.ncbi.nlm.nih.gov/articles/PMC6747086/table/ijerph-16-03126-t001
- Russell BA, Cerny FJ, Stathopoulos ET. *Effects of varied vocal intensity on ventilation and energy expenditure in women and men.* J Speech Lang Hear Res. 1998;41(2):239–248. https://doi.org/10.1044/jslhr.4102.239
- Moon SJ, Lindblom B. *Two experiments on oxygen consumption during speech production: vocal effort and speaking tempo.* Proc. ICPhS 2003. https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_3129.pdf
- Byrne NM et al. *Metabolic equivalent: one size does not fit all.* J Appl Physiol. 2005. https://pubmed.ncbi.nlm.nih.gov/15831804/
- *Resting oxygen uptake value of 1 metabolic equivalent of task in older adults: a systematic review and descriptive analysis.* Sports Med. 2021. https://doi.org/10.1007/s40279-021-01539-1
- *Older Adult Compendium of Physical Activities.* 2024. https://pmc.ncbi.nlm.nih.gov/articles/pmid/38242593
- Mifflin MD, St Jeor ST et al. *A new predictive equation for resting energy expenditure in healthy individuals.* Am J Clin Nutr. 1990;51:241–247.
