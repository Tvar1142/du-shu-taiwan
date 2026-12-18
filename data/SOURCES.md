# Data sources and terms

| Data | Snapshot and source | License and treatment |
| --- | --- | --- |
| Taiwan headwords, readings, radicals and stroke counts | [MOE Revised Mandarin Chinese Dictionary](https://dict.revised.moe.edu.tw/), [machine-readable mirror by g0v](https://github.com/g0v/moedict-data/tree/a6dc997417507eb510fc29822bc514de2c92728c) | © Ministry of Education, Republic of China (Taiwan), original author Ministry of Education Mandarin Promotion Council. [CC BY-ND 3.0 Taiwan](https://creativecommons.org/licenses/by-nd/3.0/tw/). The publisher permits format conversion and subsequent uses. The pipeline selects and republishes individual reference fields, reproduces none of its definitions and leaves its readings intact apart from trimming boundary whitespace. Original editorial overrides take precedence. Mirror format arrangement by kcwu is CC0. |
| Supplemental English glosses | [CC-CEDICT, published by MDBG](https://cc-cedict.org/wiki/), export 2026-12-09T04:19:42Z. CEDICT © 1997–1998 Paul Andrew Denisowski, with contributions by the CC-CEDICT community. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Filtered cross-references, selected Taiwan headwords, selected or shortened glosses. Adapted glosses remain under CC BY-SA 4.0. |
| Character-frequency weights | [FrequencyWords by Hermit Dave](https://github.com/hermitdave/FrequencyWords/tree/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/zh_tw), zh_tw 50k generated from [OPUS OpenSubtitles 2018](https://opus.nlpl.eu/OpenSubtitles-v2018.php) | Published frequency data CC BY-SA 4.0. Kept Han-only Traditional tokens and aggregated token counts into code-point counts. The resulting weights remain CC BY-SA 4.0. |
| Ideographic variant classification | [Unicode Unihan 17.0.0](https://www.unicode.org/Public/17.0.0/ucd/Unihan.zip), Unicode, Inc. | [Unicode License v3](https://www.unicode.org/license.txt). Selected variant fields used to filter data and build a numeric deny list. |
| Supplemental component decomposition | [Make Me a Hanzi by Shaunak Kishore](https://github.com/skishore/makemeahanzi/tree/bddc96d41bef78427ed0e034e9f7e31d71fd1b92), derived from Unicode Unihan and CJKlib | LGPL-3.0-or-later. The pipeline selects and converts decomposition trees into lists of displayable components. These adapted component fields remain LGPL-3.0-or-later. The upstream data, transformation script and license texts provide the source form. |
| Stroke vectors and medians | [Hanzi Writer Data](https://github.com/chanind/hanzi-writer-data/tree/68d10a4b21150cae5e1ebbd223eed289cf32d90c), derived from Make Me a Hanzi and Arphic Technology's PL fonts | Arphic Public License. Selected Traditional characters whose vector stroke count matches the MOE entry. Grouped files into Unicode buckets and omitted unused radical path indices. A matching count is a useful filter and can still hide shape or order differences. |
| Course, explanatory mnemonics, reading passages, and illustration | Original to 讀島. The illustration was generated for the app. | Original text data are made available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), attributed to 讀島 contributors. |
| Zhuyin sound recordings | 2017 © Ministry of Education, R.O.C., [Mandarin Phonetic Symbols Handbook open components](https://language.moe.gov.tw/001/Upload/Files/site_content/M0001/juyin/index.html) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 37 WAV files were converted to MP3 and paired with the symbols using the handbook’s HTML audio numbering. [Original license notice](../public/licenses/moe-zhuyin-audio.txt). |
| Selected word and tone recordings | Native Standard Mandarin recordings from Wikimedia Commons | Individually licensed. See [recording credits and source URLs](../public/licenses/word-audio.txt). Converted from Ogg to MP3. The index matches each recording to the displayed pronunciation. Some clips use a homophone, and some speakers have regional accents outside Taiwan. |

See the repository’s [license texts](../public/licenses/) and the app’s **About** screen. Each dataset’s cited license applies to its own fields in the bundled JSON collection.

## Rebuild

Download the files in the table into a directory using the names below. Keep the CC-CEDICT gzip export as a snapshot because the publisher’s live URL changes.

- freq.txt · zh_tw_50k.txt
- moe.xz · dict-revised.json.xz
- cedict.gz · [MDBG gzip export](https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz)
- Unihan.zip · Unicode 17.0.0
- decomposition.txt · Make Me a Hanzi dictionary.txt
- strokes.tgz · [Hanzi Writer Data archive](https://codeload.github.com/chanind/hanzi-writer-data/tar.gz/68d10a4b21150cae5e1ebbd223eed289cf32d90c)

Run `python3 scripts/build-data.py /path/to/snapshots` from the repository root. The prebuilt JSON is committed so builds do not fetch data. Inspect the diff, rerun tests, and update the upstream attribution when refreshing snapshots.

```text
b3bfa426ebd05225b1963cd557ce844d52912c5534c08b40ebeaec8768f36034  freq.txt
5cc4ec0efd7e549621edf9b46d261989230c1729d9dc2c8e2056f4b21c8a93da  moe.xz
378d7ead86412232bb733cc0c37bd0f1d2d8d7a23cedd5a8c4adf6171cd5a843  cedict.gz
f7a48b2b545acfaa77b2d607ae28747404ce02baefee16396c5d2d7a8ef34b5e  Unihan.zip
744bb05d5b0742e9ee35c37791f94d56a173349b3367569e7ca11e510364d203  decomposition.txt
```
