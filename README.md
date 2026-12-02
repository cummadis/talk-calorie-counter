# Talk Calorie Counter

A small web page that estimates the calories you burn by talking, from your phone's microphone or a recording.

**Live page:** https://cummadis.github.io/talk-calorie-counter/

It is a fun estimate, not a medical or fitness measurement. The science behind the energy cost of speech is thin, and the page says so.

## How to use it

1. Enter your weight.
2. Tap **Record live** and talk, or choose an audio recording.
3. Optional: enter **Hours spoken** to scale the result to a longer stretch of talking.
4. Optional: tick **Include resting calories** to see the total, not just the extra from talking.
5. For better loudness readings, record yourself reading aloud for 30 seconds at a comfortable volume and tap **Save this clip as my normal voice**.

## The equation

```
extra kcal = weight (kg) × 0.25 × L × R × hours spoken
```

| Term | Meaning |
|---|---|
| weight | Body weight in kg. Energy cost in METs scales with body mass. |
| 0.25 | Extra effort of talking over sitting quietly, in METs. |
| L | Loudness factor. 1.0 at your normal speaking level. |
| R | Pace factor. 1.0 at your normal syllable rate. |
| hours spoken | Time your voice was actually going, not the length of the conversation. |

One MET is roughly 1 kcal per kg of body weight per hour, the energy cost of sitting quietly. So `weight × METs × hours` gives kcal.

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

### Resting calories (optional)

When **Include resting calories** is on, the page adds what your body burns at rest over the same time:

- the hours you entered, or
- the full length of the recording, if hours is empty.

The resting rate comes from one of two sources:

- **Personal:** with sex, age and height set, the Mifflin-St Jeor equation:
  - men: `10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5` kcal per day
  - women: `10 × weight (kg) + 6.25 × height (cm) − 5 × age − 161` kcal per day
- **Default:** without them, 1 kcal per kg per hour (1 MET).

Talking calories are unchanged either way; the page shows both lines and their sum.

## How the audio is measured

Everything runs in your browser. **No audio is uploaded or stored.** The page reads loudness every 20 ms and keeps only those numbers.

1. **Background level:** the quietest 10% of the recording.
2. **Your normal level:** the saved calibration clip if you have one. Otherwise, the typical level of the loudest stretches in this recording.
3. **Your speech:** moments within 12 dB of your normal level count as you talking. Quieter voices, such as the other person in a conversation farther from the mic, are left out.
4. **Syllables:** peaks in the smoothed loudness at least 3 dB above their surroundings.

Weight, settings and your calibration are kept in your browser's local storage on that device only.

## Known limits

- Without a calibration clip, each recording is compared with itself, so the loudness factor stays near 1.0.
- Phones apply automatic gain to recordings, which flattens loudness. Live recording turns this off where the browser allows.
- A loud person next to you, or a phone placed between two speakers, will be counted as you.
- Gesturing, standing, laughing and emotional arousal are ignored, though they may burn more than the speech itself.
- One older study found normal-volume speech hard to tell apart from silence.

## Sources

- Ainsworth BE et al. *2024 Adult Compendium of Physical Activities.* https://pacompendium.com/
- Ainsworth BE et al. *Compendium of physical activities: an update of activity codes and MET intensities.* Med Sci Sports Exerc. 2000;32(9 Suppl):S498–504. https://pubmed.ncbi.nlm.nih.gov/10993420/
- MET values for sitting and talking (Compendium codes 07021, 09055): https://pmc.ncbi.nlm.nih.gov/articles/PMC6747086/table/ijerph-16-03126-t001
- Russell BA, Cerny FJ, Stathopoulos ET. *Effects of varied vocal intensity on ventilation and energy expenditure in women and men.* J Speech Lang Hear Res. 1998;41(2):239–248. https://doi.org/10.1044/jslhr.4102.239
- Moon SJ, Lindblom B. *Two experiments on oxygen consumption during speech production: vocal effort and speaking tempo.* Proc. ICPhS 2003. https://www.internationalphoneticassociation.org/icphs-proceedings/ICPhS2003/papers/p15_3129.pdf
- Mifflin MD, St Jeor ST et al. *A new predictive equation for resting energy expenditure in healthy individuals.* Am J Clin Nutr. 1990;51:241–247.
