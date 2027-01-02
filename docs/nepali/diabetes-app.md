# The Diabetes App page in Nepali: a draft to review

**Nobody has reviewed this, and it must not go on the site until a native speaker has.** Drafted by Claude on 2027-01-02 from
`src/data/projects/diabetes-app.ts`, for `/projects/diabetes-app`. The steps of the tours are not translated yet.

To review: correct the Nepali in place. Please look hardest at _What it does not do_ and _Where it stands today_, where a wrong
word could make a promise about somebody's health.

Words to settle first, because every page will use them:

- **Reading** is रिडिङ and **range** is दायरा, as in the app.
- **Sugar** is सुगर here. The app also says चिनी and ग्लुकोज.
- **Sharing** is साझा गर्नु. The app also uses बाँड्नु.
- **Numbers** are in 0 to 9 and not ० to ९, so they look as they do on a meter.
- **Sita and Anu** both get the respectful form. Anu could take a closer one.

## The introduction

| English                                                                                                                                                                                                                                                         | नेपाली                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A notebook for your sugar readings that stays on your phone                                                                                                                                                                                                     | तपाईंको सुगरको नाप लेख्ने कापी, जुन तपाईंकै फोनमा रहन्छ                                                                                                                                                                       |
| If you have diabetes, you check your sugar at home, take your medicines, and see a doctor every few months. Most of what happens in between is forgotten by the next visit.                                                                                     | मधुमेह भएपछि घरमै सुगर जाँचिन्छ, औषधि खाइन्छ र केही महिनामा एकपटक डाक्टरलाई भेटिन्छ। बीचमा भएका धेरैजसो कुरा अर्को भेटसम्ममा बिर्सिइन्छ।                                                                                      |
| The Diabetes App keeps it for you. You take a photo of your meter and type the number, and the photo stays beside it. The app shows how your readings are going, keeps your doctor’s plan where you can see it, and makes a summary to take to your next visit. | Diabetes App ले ती कुरा राखिदिन्छ। तपाईं मिटरको फोटो खिचेर अङ्क लेख्नुहुन्छ, र फोटो त्यही अङ्कसँगै रहन्छ। एपले तपाईंका रिडिङ कस्ता आइरहेका छन् देखाउँछ, डाक्टरको योजना देखिने ठाउँमा राख्छ र अर्को भेटमा लैजान सारांश बनाउँछ। |

## What it does

| English                                                             | नेपाली                                                              |
| ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Keeps your readings, with the photo of the meter beside the number. | तपाईंका रिडिङ राख्छ, अङ्कसँगै मिटरको फोटो पनि।                      |
| Suggests values from a lab report, for you to check one by one.     | ल्याब रिपोर्टबाट मानहरू सुझाउँछ, जसलाई तपाईं एकएक गरी जाँच्नुहुन्छ। |
| Reminds you of the medicines your doctor gave you.                  | डाक्टरले दिनुभएको औषधि खाने बेला सम्झाउँछ।                          |
| Makes a PDF summary for your doctor.                                | डाक्टरका लागि PDF सारांश बनाउँछ।                                    |
| Works with no internet, in English and Nepali.                      | इन्टरनेट नभए पनि चल्छ, अङ्ग्रेजी र नेपालीमा।                        |

## What it does not do

| English                                                     | नेपाली                                                     |
| ----------------------------------------------------------- | ---------------------------------------------------------- |
| It does not work out or suggest an insulin dose.            | यसले इन्सुलिनको मात्रा निकाल्दैन र सुझाउँदैन।              |
| It does not give medical advice. Your doctor decides.       | यसले चिकित्सकीय सल्लाह दिँदैन। निर्णय डाक्टरले गर्नुहुन्छ। |
| It is not an emergency service, and alerts are not instant. | यो आपतकालीन सेवा होइन, र सूचना तुरुन्तै नआउन सक्छ।         |
| It does not keep a copy of your record in a cloud.          | यसले तपाईंको रेकर्डको प्रति क्लाउडमा राख्दैन।              |

## Where it stands today

| English                                                                                                                                                                                                                                                                                                                            | नेपाली                                                                                                                                                                                                                                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The app is not open to the public yet. Logging, the plan, reminders, summaries and backups work in our test builds on Android. Sharing with family and clinics is built, and stays switched off until we have tested pairing with people. Reading the number from the meter photo is still being measured, so for now you type it. | यो एप अहिले सबैका लागि खुला छैन। रिडिङ लेख्ने, योजना, रिमाइन्डर, सारांश र ब्याकअप Android का हाम्रा परीक्षण संस्करणमा चल्छन्। परिवार र क्लिनिकसँग साझा गर्ने सुविधा बनिसकेको छ, तर मानिसहरूसँग फोन जोड्ने काम नजाँचेसम्म बन्द रहन्छ। मिटरको फोटोबाट अङ्क पढ्ने काम कत्तिको ठिक हुन्छ भनेर अझै नाप्दै छौं, त्यसैले अहिले अङ्क तपाईं आफैं लेख्नुहुन्छ। |
| These screens are replicas made for this page, with an invented person and invented readings. Nothing you tap is saved.                                                                                                                                                                                                            | यी स्क्रिन यो पानाका लागि बनाइएका नमुना हुन्। यसमा भएको व्यक्ति र रिडिङ काल्पनिक हुन्। तपाईंले थिचेको केही पनि सुरक्षित हुँदैन।                                                                                                                                                                                                                      |

## Use case 1

| English                                                              | नेपाली                                                                   |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| A reading before breakfast                                           | बिहान खानुअघिको रिडिङ                                                    |
| Sita, 58, at home                                                    | सीता, 58 वर्ष, घरमा                                                      |
| Works with no internet.                                              | इन्टरनेट नभए पनि चल्छ।                                                   |
| Sita writes her sugar on loose paper, and some mornings she forgets. | सीता आफ्नो सुगर खुला कागजमा लेख्नुहुन्छ, र कुनै कुनै बिहान बिर्सनुहुन्छ। |
| She photographs the meter.                                           | उहाँ मिटरको फोटो खिच्नुहुन्छ।                                            |
| She types 112 and saves it, with no internet.                        | उहाँ 112 लेखेर सुरक्षित गर्नुहुन्छ, इन्टरनेटबिनै।                        |
| The photo stays with the reading.                                    | फोटो त्यही रिडिङसँग रहन्छ।                                               |
| It joins the rest of her month.                                      | त्यो उहाँको महिनाभरका अरू रिडिङमा थपिन्छ।                                |
| The month is already written down when she next sees her doctor.     | अर्को पटक डाक्टरलाई भेट्दा महिनाभरको कुरा लेखिसकिएको हुन्छ।              |

## Use case 2

| English                                                           | नेपाली                                                                                |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| A daughter helps from far away                                    | टाढाबाट छोरीको साथ                                                                    |
| Sita and her daughter Anu                                         | सीता र उहाँकी छोरी अनु                                                                |
| Opens once we have tested pairing with people.                    | मानिसहरूसँग फोन जोड्ने काम जाँचेपछि खुल्छ।                                            |
| Anu works abroad and asks about the readings on every call.       | अनु विदेशमा काम गर्नुहुन्छ र हरेक फोनमा रिडिङबारे सोध्नुहुन्छ।                        |
| Sita adds Anu and picks what she sees.                            | सीता अनुलाई थप्नुहुन्छ र अनुले के देख्ने छान्नुहुन्छ।                                 |
| Sita picks “Range only”, so the numbers stay with her.            | सीता “दायरा मात्र” छान्नुहुन्छ, त्यसैले अङ्क सीतासँगै रहन्छन्।                        |
| Anu’s phone shows a word for each reading.                        | अनुको फोनले हरेक रिडिङका लागि एउटा शब्द देखाउँछ।                                      |
| Sita can stop sharing whenever she likes.                         | सीताले चाहेको बेला साझा गर्न रोक्न सक्नुहुन्छ।                                        |
| Anu knows how it is going, and Sita keeps what she wants to keep. | अनुलाई कस्तो चलिरहेको छ थाहा हुन्छ, र सीताले आफूसँगै राख्न चाहेको कुरा आफूसँगै रहन्छ। |

## Use case 3

| English                                                                    | नेपाली                                                                   |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| The doctor’s plan, out of the drawer                                       | दराजबाट बाहिर आएको डाक्टरको योजना                                        |
| Sita, after a visit                                                        | सीता, डाक्टरलाई भेटेपछि                                                  |
| Sita copies the plan from paper. A plan signed at the clinic comes later.  | सीता कागजबाट योजना सार्नुहुन्छ। क्लिनिकमै हस्ताक्षर भएको योजना पछि आउँछ। |
| The paper with the medicine times gets lost in a drawer.                   | औषधिको समय लेखिएको कागज दराजमा हराउँछ।                                   |
| Sita copies the plan from the paper once.                                  | सीता कागजबाट योजना एकपटक सार्नुहुन्छ।                                    |
| The app shows that she typed it in.                                        | त्यो उहाँ आफैंले लेख्नुभएको हो भनेर एपले देखाउँछ।                        |
| The phone reminds her at those times.                                      | फोनले ती समयमा सम्झाउँछ।                                                 |
| One tap records that she took it.                                          | एकपटक थिचेपछि औषधि खाएको लेखिन्छ।                                        |
| The plan is where she can see it, and nothing in it was made up by an app. | योजना उहाँले देख्ने ठाउँमा हुन्छ, र त्यसमा एपले आफैं बनाएको केही हुँदैन। |
