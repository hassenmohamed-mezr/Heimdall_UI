// Arabic / English for every page. Loaded in <head> without defer, so the direction is right from the first paint.
//  - The English text in the pages is the key; AR below holds its Arabic. Text without an entry stays as it is.
//  - Static text: every text node and placeholder/title/aria-label/alt is swapped in place. Anything inside
//    translate="no" (names, messages, numbers from the service) is never touched.
//  - Text written by scripts: t('Age {n}', { n: 52 }). Redraw on the "langchange" event of document.
//  - The choice is kept in this browser and shared by all pages. Direction comes from <html dir>; the style sheets use
//    logical properties (inline-start / inline-end), so the whole layout turns with it.
(() => {
  const AR = {
    // ---- shared
    'Heimdall home': 'الصفحة الرئيسية لهايمدال', 'Pages': 'الصفحات', 'Demo': 'تجريبي', 'Sign in': 'تسجيل الدخول', 'Home': 'الرئيسية',
    'Contributors': 'فريق العمل', 'Back to Heimdall': 'العودة إلى هايمدال', 'Above the line': 'فوق الخط', 'Near the line': 'قرب الخط',
    'Below the line': 'تحت الخط', 'Save': 'حفظ', 'Cancel': 'إلغاء', 'Remove': 'حذف',
    'Research prototype for demonstration only. Not a medical device. The physician decides.': 'نموذج بحثي للعرض فقط، وليس جهازاً طبياً. القرار للطبيب.',
    'Digital Egypt Pioneers graduation project, 2026': 'مشروع تخرج مبادرة رواد مصر الرقمية، 2026',

    // ---- home
    'Heimdall: early warning for breast cancer': 'هايمدال: إنذار مبكر لسرطان الثدي',
    'Vision': 'الرؤية', 'Early warning for breast cancer': 'إنذار مبكر لسرطان الثدي',
    'See who needs a closer look, today.': 'اعرف من تحتاج إلى نظرة أقرب، اليوم.',
    'Heimdall reads a woman’s clinical data and her mammogram, then places her against one alert line. The doctor decides.':
      'يقرأ هايمدال البيانات السريرية للمرأة وصورة الماموجرام، ثم يحدد موقعها من خط تنبيه واحد. والقرار للطبيب.',
    'Sign in to Heimdall': 'الدخول إلى هايمدال', 'How it works': 'كيف يعمل', 'Demo.': 'نسخة تجريبية.',
    'A research prototype built to prove the idea works. Not a medical device, and not used on real patients.':
      'نموذج بحثي لإثبات أن الفكرة تعمل. ليس جهازاً طبياً، ولا يُستخدم مع مريضات حقيقيات.',
    'Above the line: review first': 'فوق الخط: تُراجَع أولاً', 'What the dots mean': 'معنى النقاط',
    'Three readings, one line.': 'ثلاث قراءات، وخط واحد.',
    'Each part works on its own and reports to the same screen, so a clinic can start with what it has.':
      'كل جزء يعمل وحده ويعرض نتيجته على الشاشة نفسها، فتبدأ العيادة بما هو متاح لديها.',
    'Clinical risk': 'الخطر السريري', 'A one-year risk from routine questions, set against women of her age.': 'تقدير للخطر خلال سنة من أسئلة معتادة، مقارنةً بمن هن في عمرها.',
    'AUC on 597,859 unseen screening exams': 'AUC على 597,859 فحصاً لم يرها النموذج',
    'Mammogram': 'الماموجرام', 'Finds the breast, scores the image, and marks the area only when it crosses the alert line.':
      'يحدد موضع الثدي، ويعطي الصورة درجة، ولا يعلّم المنطقة إلا إذا تجاوزت خط التنبيه.',
    'AUC on 3,523 unseen images': 'AUC على 3,523 صورة لم يرها النموذج',
    'Assistant': 'المساعد', 'Explains the results in Arabic or English, about the open patient only, and never gives a diagnosis.':
      'يشرح النتائج بالعربية أو الإنجليزية، عن المريضة المفتوح ملفها فقط، ولا يعطي تشخيصاً أبداً.',
    'attempts to break it held': 'محاولة لاختراقه صمد أمامها',
    'Where the line sits.': 'أين يقع الخط؟',
    'The mammogram score crossed the alert threshold. Review her first.': 'درجة الماموجرام تجاوزت حد التنبيه. تُراجَع أولاً.',
    'Her clinical risk is above the reference for her age. Keep her in view.': 'خطرها السريري أعلى من المرجع لعمرها. تبقى تحت النظر.',
    'Nothing crossed a threshold. Routine follow-up.': 'لم يتجاوز شيء الحد. متابعة معتادة.',
    'Next: Egyptian data, governorate by governorate.': 'الخطوة التالية: بيانات مصرية، محافظة بعد محافظة.',
    'Today’s models learned from screening data collected outside Egypt. We are planning how to collect Egyptian data, starting with four governorates. More will follow as support grows from donors, partners and the Ministry of Health and Population.':
      'تعلمت نماذج اليوم من بيانات فحص جُمعت خارج مصر. نخطط الآن لطريقة جمع بيانات مصرية، بدايةً بأربع محافظات، ثم تنضم محافظات أخرى كلما زاد الدعم من المتبرعين والشركاء ووزارة الصحة والسكان.',
    'Planning stage: no Egyptian data collected yet': 'مرحلة التخطيط: لم تُجمع بيانات مصرية بعد',
    'The Nile from Aswan to the Mediterranean. Planned first: Alexandria, Cairo, Giza and Aswan. Other governorates later, with support.':
      'النيل من أسوان إلى البحر المتوسط. البداية: الإسكندرية والقاهرة والجيزة وأسوان. باقي المحافظات لاحقاً مع توفر الدعم.',
    'Mediterranean Sea': 'البحر المتوسط', 'Lake Nasser': 'بحيرة ناصر', 'River Nile': 'نهر النيل',
    'Beheira': 'البحيرة', 'Kafr El Sheikh': 'كفر الشيخ', 'Gharbia': 'الغربية', 'Dakahlia': 'الدقهلية', 'Damietta': 'دمياط', 'Menoufia': 'المنوفية',
    'Qalyubia': 'القليوبية', 'Sharqia': 'الشرقية', 'Faiyum': 'الفيوم', 'Beni Suef': 'بني سويف', 'Minya': 'المنيا', 'Asyut': 'أسيوط', 'Sohag': 'سوهاج',
    'Qena': 'قنا', 'Luxor': 'الأقصر', 'Alexandria': 'الإسكندرية', 'Cairo': 'القاهرة', 'Giza': 'الجيزة', 'Aswan': 'أسوان',
    'Planned': 'مخطط لها', 'Planned first': 'البداية', 'Later, with support': 'لاحقاً مع توفر الدعم',
    'What comes next.': 'ما القادم؟',
    'Four tools we plan to add, each reporting to the same line. Point at one to see what it will do.':
      'أربع أدوات نخطط لإضافتها، وكلها تصب في الخط نفسه. أشر إلى أي أداة لترى ما ستفعله.',
    'Pathology report reader': 'قارئ تقرير الباثولوجي',
    'Reads ER, PR, HER2 and Ki-67 from the pathology report and names the molecular subtype: luminal A, luminal B, HER2-positive or triple-negative.':
      'يقرأ ER وPR وHER2 وKi-67 من تقرير الباثولوجي ويحدد النوع الجزيئي: لومينال A أو لومينال B أو إيجابي HER2 أو ثلاثي السلبية.',
    'Biopsy image classifier': 'مصنّف صور الخزعة',
    'Tells cancer types apart on biopsy images, such as DCIS, invasive ductal and invasive lobular carcinoma, and tells benign lumps like fibroadenoma from cancer.':
      'يميّز أنواع السرطان في صور الخزعة، مثل السرطان القنوي الموضعي (DCIS) والقنوي الغازي والفصيصي الغازي، ويفرّق بين السرطان والأورام الحميدة مثل الورم الغدي الليفي.',
    'Breast ultrasound': 'أشعة تليفزيونية على الثدي',
    'A second view next to the mammogram, useful for younger women and dense breasts.': 'نظرة ثانية بجانب الماموجرام، تفيد مع السيدات الأصغر سناً والثدي عالي الكثافة.',
    'Wider risk profile': 'ملف خطر أوسع',
    'Adds risk factors such as type 2 diabetes, family history and BRCA1/2 results when they are known.':
      'يضيف عوامل خطر مثل السكري من النوع الثاني والتاريخ العائلي ونتائج BRCA1/2 عند توفرها.',
    'All of it through an open API that clinic systems can call.': 'وكل ذلك من خلال API مفتوح تستطيع أنظمة العيادات استخدامه.',
    'Planned, not built yet': 'مخطط لها، لم تُبنَ بعد',
    'The watch is ready.': 'الحارس جاهز.',
    // the drawings of the planned tools
    'Drawing: a pathology report goes into the tool and one of four subtypes comes out': 'رسم: تقرير باثولوجي يدخل الأداة ويخرج واحد من أربعة أنواع',
    'Drawing: a biopsy image goes into the tool and it names the kind of tissue': 'رسم: صورة خزعة تدخل الأداة فتحدد نوع النسيج',
    'Drawing: a lump hidden in a dense mammogram stands out on ultrasound': 'رسم: كتلة مختفية في ماموجرام عالي الكثافة تظهر بوضوح في الأشعة التليفزيونية',
    'Drawing: each new factor moves her risk against what is usual for her age': 'رسم: كل عامل جديد يحرك خطرها مقارنةً بالمعتاد لعمرها',
    'Pathology': 'باثولوجي', 'low': 'منخفض', 'high': 'مرتفع', 'Luminal A': 'لومينال A', 'Luminal B': 'لومينال B', 'HER2-positive': 'إيجابي HER2', 'Triple-negative': 'ثلاثي السلبية',
    'Invasive ductal': 'قنوي غازٍ', 'Invasive lobular': 'فصيصي غازٍ', 'Fibroadenoma': 'ورم غدي ليفي', 'Ultrasound': 'تليفزيونية',
    'Type 2 diabetes': 'سكري النوع الثاني', 'Family history': 'تاريخ عائلي', 'Usual for her age': 'المعتاد لعمرها',

    // ---- contributors
    'Contributors · Heimdall': 'فريق العمل · هايمدال', 'Edit team': 'تعديل الفريق', 'Open Heimdall': 'فتح هايمدال',
    'The people behind the watch.': 'الفريق وراء هايمدال.',
    'The team and the supervisor building Heimdall. More members will be added soon.': 'الفريق والمشرف الذين يبنون هايمدال. سينضم أعضاء آخرون قريباً.',
    'Coming soon': 'قريباً', 'Supervisor': 'المشرف', 'Team Leader and Orchestration': 'قائد الفريق ومسؤول الربط بين الأنظمة', 'Portrait of {name}': 'صورة {name}',

    // ---- sign in
    'Sign in · Heimdall': 'تسجيل الدخول · هايمدال', 'Open today’s watch.': 'افتح متابعة اليوم.', 'Username': 'اسم المستخدم', 'Password': 'كلمة المرور',
    'Show': 'إظهار', 'Hide': 'إخفاء', 'Back to home': 'العودة إلى الرئيسية', 'Research prototype. Access is limited to the project team.': 'نموذج بحثي. الدخول لفريق المشروع فقط.',
    'Enter your username and password.': 'أدخل اسم المستخدم وكلمة المرور.', 'Signing in…': 'جارٍ الدخول…',
    'Too many attempts. Wait a few minutes, then try again.': 'محاولات كثيرة. انتظر بضع دقائق ثم حاول مرة أخرى.',
    'That username and password do not match.': 'اسم المستخدم أو كلمة المرور غير صحيح.',
    'Heimdall is not answering. Check that it is running.': 'هايمدال لا يستجيب. تأكد أنه يعمل.',

    // ---- the app: header and horizon
    'Open an earlier patient': 'فتح مريضة سابقة', 'Earlier patients': 'مريضات سابقات', 'Earlier patients ({n})': 'مريضات سابقات ({n})',
    'Settings': 'الإعدادات', 'Team': 'الفريق', 'Edit the Contributors page': 'تعديل صفحة فريق العمل', 'Add patient': 'إضافة مريضة', 'Sign out': 'تسجيل الخروج',
    'Today\'s patients against the decision threshold': 'مريضات اليوم بالنسبة لحد التنبيه',
    'Above the line: needs review': 'فوق الخط: تحتاج مراجعة', 'Morning': 'صباحاً', 'Evening': 'مساءً',
    'No patients seen today. Add the first one to start the watch.': 'لا توجد مريضات اليوم. أضف أول مريضة لبدء المتابعة.', 'Load demo day': 'تحميل يوم تجريبي',
    'No patients yet today.': 'لا توجد مريضات اليوم بعد.',
    'above the line': 'فوق الخط', 'near the line': 'قرب الخط', 'below the line': 'تحت الخط', 'no signals yet': 'لا توجد نتائج بعد',
    // the selected patient
    'Select a patient on the line, or add one.': 'اختر مريضة من الخط، أو أضف مريضة جديدة.',
    'Each dot is a woman seen today. Dots rise above the line only when a signal crosses its threshold.': 'كل نقطة هي مريضة اليوم. لا ترتفع النقطة فوق الخط إلا إذا تجاوزت نتيجتها حد التنبيه.',
    'Selected patient': 'المريضة المختارة', 'Age {n}, ': 'العمر {n}، ', 'demo patient': 'مريضة تجريبية',
    'Enter clinical data': 'إدخال البيانات السريرية', 'Upload mammogram': 'رفع ماموجرام', 'Remove patient': 'حذف المريضة',
    'Remove {name}? Click again': 'حذف {name}؟ اضغط مرة أخرى', 'Removing…': 'جارٍ الحذف…',
    'She was not removed: the Heimdall service did not answer. Check that it is running, then try again.': 'لم تُحذف المريضة: خدمة هايمدال لم تستجب. تأكد أنها تعمل ثم حاول مرة أخرى.',
    'Ask Heimdall about this patient': 'اسأل هايمدال عن هذه المريضة', 'Ask about this patient': 'اسأل عن هذه المريضة', 'Ask': 'اسأل',
    'Above the line. Needs your review.': 'فوق الخط. تحتاج مراجعتك.', 'Near the line.': 'قرب الخط.', 'Below the line.': 'تحت الخط.', 'No signals yet.': 'لا توجد نتائج بعد.',
    'The mammogram score is above the alert threshold.': 'درجة الماموجرام فوق حد التنبيه.',
    'Her clinical risk is also above the reference for her age.': 'وخطرها السريري أيضاً أعلى من المرجع لعمرها.',
    'Her clinical risk is not above the reference for her age.': 'خطرها السريري ليس أعلى من المرجع لعمرها.',
    'No clinical data yet.': 'لم تُدخل البيانات السريرية بعد.', 'Her clinical risk is above the reference for her age.': 'خطرها السريري أعلى من المرجع لعمرها.',
    'The mammogram score is below its threshold.': 'درجة الماموجرام تحت حد التنبيه.', 'No mammogram has been analysed.': 'لم يُحلَّل ماموجرام بعد.',
    'No signal is above its reference.': 'لا توجد نتيجة أعلى من مرجعها.', 'Enter clinical data or upload a mammogram.': 'أدخل البيانات السريرية أو ارفع ماموجرام.',
    // the two signals
    'Signals': 'النتائج', 'Clinical risk, next 12 months': 'الخطر السريري خلال 12 شهراً', 'Mammogram score': 'درجة الماموجرام', 'No data': 'لا توجد بيانات', 'No image': 'لا توجد صورة',
    'Enter clinical data to estimate her one-year risk.': 'أدخل البيانات السريرية لتقدير خطرها خلال سنة.',
    'Upload a mammogram (DICOM, PNG or JPG) to add the second signal.': 'ارفع صورة ماموجرام (DICOM أو PNG أو JPG) لإضافة النتيجة الثانية.',
    'No age reference available.': 'لا يوجد مرجع متاح لهذا العمر.',
    'Above the reference for age {n} ({ref}, the estimate at her age when nothing else is known).': 'أعلى من المرجع لعمر {n} ({ref}، وهو التقدير لعمرها دون أي بيانات أخرى).',
    'Not above the reference for age {n} ({ref}, the estimate at her age when nothing else is known).': 'ليس أعلى من المرجع لعمر {n} ({ref}، وهو التقدير لعمرها دون أي بيانات أخرى).',
    'Given: {list}.': 'المُدخل: {list}.', 'density {x}': 'كثافة {x}', 'one first-degree relative': 'قريبة واحدة من الدرجة الأولى', 'two or more first-degree relatives': 'قريبتان أو أكثر من الدرجة الأولى',
    'prior breast procedure': 'إجراء سابق بالثدي', 'on HRT': 'علاج هرموني حالي', 'previous false positive': 'نتيجة إيجابية كاذبة سابقة',
    'Above the alert threshold ({t}).': 'فوق حد التنبيه ({t}).', 'Below the alert threshold ({t}).': 'تحت حد التنبيه ({t}).',
    'More sensitive setting.': 'الإعداد الأعلى حساسية.', 'More specific setting.': 'الإعداد الأعلى نوعية.',
    'Mammogram with the region the model looked at marked': 'ماموجرام عليه المنطقة التي ركّز عليها النموذج',
    'Image not kept after reload. Upload it again to view it.': 'لا تُحفظ الصورة بعد إعادة تحميل الصفحة. ارفعها مرة أخرى لعرضها.',
    'Where the model looked. Shown only because the score is above the threshold.': 'المنطقة التي ركّز عليها النموذج. تظهر فقط لأن الدرجة فوق الحد.',
    'No region marked: the score is below the threshold.': 'لا توجد منطقة محددة: الدرجة تحت الحد.',
    // the conversation
    'Clinical data entered (age {n}).': 'تم إدخال البيانات السريرية (العمر {n}).', 'Mammogram uploaded: {file}': 'تم رفع الماموجرام: {file}',
    'Analysing the mammogram…': 'جارٍ تحليل الماموجرام…', 'Estimating the risk…': 'جارٍ تقدير الخطر…', 'Heimdall is thinking…': 'هايمدال يفكر…',
    'The Heimdall service could not be reached. Check that it is running, then try again.': 'تعذّر الاتصال بخدمة هايمدال. تأكد أنها تعمل ثم حاول مرة أخرى.',
    'A result from "{tool}" cannot be shown by this version of the interface.': 'لا يمكن عرض نتيجة "{tool}" في هذا الإصدار من الواجهة.',
    'Unsupported file. Upload a mammogram as DICOM (.dcm), PNG or JPG.': 'نوع الملف غير مدعوم. ارفع الماموجرام بصيغة DICOM (.dcm) أو PNG أو JPG.',
    // footer
    'Browser storage is full, so the last change was not saved. Remove patients you no longer need.': 'مساحة التخزين في المتصفح ممتلئة، فلم يُحفظ آخر تغيير. احذف المريضات اللاتي لم تعد تحتاج ملفاتهن.',
    'Decision support, not a diagnosis. The physician decides. The marked region shows where the model looked; it is not a confirmed lesion. Names and chats stay in this browser; results are also saved on the computer that runs Heimdall, under the patient’s phone number. Removing a patient deletes both.':
      'هذه مساعدة في اتخاذ القرار وليست تشخيصاً. القرار للطبيب. المنطقة المحددة توضح أين ركّز النموذج، وليست ورماً مؤكداً. تبقى الأسماء والمحادثات في هذا المتصفح، وتُحفظ النتائج أيضاً على الكمبيوتر الذي يشغّل هايمدال تحت رقم هاتف المريضة. حذف المريضة يمسح الاثنين.',
    // add a patient
    'Full name': 'الاسم بالكامل', 'Phone number': 'رقم الهاتف', 'Digits only, with an optional + or spaces': 'أرقام فقط، ويمكن إضافة + أو مسافات',
    'The phone number identifies the patient. An existing number opens her record.': 'رقم الهاتف هو ما يميّز المريضة. إذا كان الرقم مسجلاً يفتح ملفها.',
    // clinical form
    'Clinical data': 'البيانات السريرية', 'Age (years, 35–84)': 'العمر (بالسنوات، من 35 إلى 84)', 'e.g. 52': 'مثال: 52', 'BMI (optional)': 'مؤشر كتلة الجسم (اختياري)', 'e.g. 27.5': 'مثال: 27.5',
    'Has given birth': 'سبق لها الولادة', 'Unknown': 'غير معروف', 'No': 'لا', 'Yes': 'نعم', 'Age at first birth (years)': 'العمر عند أول ولادة (بالسنوات)', 'leave empty if unknown': 'اتركه فارغاً إذا لم يكن معروفاً',
    'Postmenopausal': 'انقطاع الطمث', 'No (pre- or peri-menopausal)': 'لا (قبل انقطاع الطمث أو في فترة الانتقال)', 'Menopause type': 'نوع انقطاع الطمث', 'Natural': 'طبيعي', 'Surgical': 'جراحي',
    'Currently on hormone therapy (HRT)': 'تتناول علاجاً هرمونياً حالياً (HRT)', 'First-degree relatives with breast cancer': 'قريبات من الدرجة الأولى مصابات بسرطان الثدي',
    'None': 'لا يوجد', 'One': 'واحدة', 'Two or more': 'اثنتان أو أكثر', 'Breast density (BI-RADS)': 'كثافة الثدي (BI-RADS)',
    'A – Almost entirely fatty': 'A – دهنية بالكامل تقريباً', 'B – Scattered fibroglandular': 'B – نسيج غدي متفرق', 'C – Heterogeneously dense': 'C – كثيفة بشكل غير متجانس', 'D – Extremely dense': 'D – كثيفة جداً',
    'Previous breast procedure (e.g. biopsy)': 'إجراء سابق بالثدي (مثل الخزعة)', 'Last mammogram result': 'نتيجة آخر ماموجرام', 'Unknown / none': 'غير معروف / لا يوجد', 'Negative': 'سلبية', 'False positive': 'إيجابية كاذبة', 'Estimate risk': 'تقدير الخطر',
    // settings
    'Heimdall writes its replies with Groq. Add up to 10 keys: when one reaches its limit, the next ready key is used straight away. Keys are saved on this computer only; just the last four characters are shown here.':
      'يكتب هايمدال ردوده باستخدام Groq. أضف حتى 10 مفاتيح: عندما يصل مفتاح إلى حده يُستخدم المفتاح الجاهز التالي مباشرة. تُحفظ المفاتيح على هذا الكمبيوتر فقط، ولا يظهر هنا إلا آخر أربعة أحرف.',
    'No keys yet. Without a key, forms and images still get a written report.': 'لا توجد مفاتيح بعد. بدون مفتاح، تحصل النماذج والصور على تقرير مكتوب كالمعتاد.',
    'Groq key': 'مفتاح Groq', 'Add key': 'إضافة مفتاح', 'Done': 'تم', 'Ready': 'جاهز', 'In use': 'قيد الاستخدام', 'Rejected by Groq': 'رفضه Groq',
    'Resting, ready again in {n} min': 'في استراحة، يعود خلال {n} دقيقة', 'Resting, ready again in {n} s': 'في استراحة، يعود خلال {n} ثانية', '(from .env)': '(من .env)',
    'Remove the key ending {x}': 'حذف المفتاح المنتهي بـ {x}', '{n} of {max} keys added here': 'أُضيف {n} من {max} مفاتيح', 'The list is full. Remove a key first.': 'القائمة ممتلئة. احذف مفتاحاً أولاً.',
    'Checking the key with Groq…': 'جارٍ التحقق من المفتاح مع Groq…', 'Key added.': 'تمت إضافة المفتاح.',
    'Key added. Groq could not be reached to check it; it will be checked on first use.': 'تمت إضافة المفتاح. تعذّر الاتصال بـ Groq للتحقق منه، وسيتم التحقق عند أول استخدام.',
    'This does not look like a Groq key (it starts with gsk_).': 'هذا لا يبدو مفتاح Groq (يبدأ بـ gsk_).', 'Groq rejected this key. Check that it was copied completely.': 'رفض Groq هذا المفتاح. تأكد أنه منسوخ بالكامل.',
    'This key is already in the list.': 'هذا المفتاح موجود في القائمة.', 'The list is full (10 keys). Remove one first.': 'القائمة ممتلئة (10 مفاتيح). احذف واحداً أولاً.',
    'This key comes from the .env file; remove it there.': 'هذا المفتاح من ملف .env، احذفه من هناك.',
    'Keys can only be changed on the computer that runs Heimdall.': 'لا يمكن تغيير المفاتيح إلا من الكمبيوتر الذي يشغّل هايمدال.',
    'Demo day': 'اليوم التجريبي',
    'Nine made-up patients with results recorded from the real models on 12 December 2026. Loading again starts the demo over. Your own patients are not touched.':
      'تسع مريضات ببيانات مُختلَقة ونتائج سُجّلت من النماذج الحقيقية يوم 12 ديسمبر 2026. إعادة التحميل تبدأ اليوم من جديد، ولا تمس مريضاتك.',
    'Remove demo patients': 'حذف المريضات التجريبيات', 'Loading…': 'جارٍ التحميل…', '{n} demo patients are on today’s horizon.': 'أُضيفت {n} مريضات تجريبيات إلى شاشة اليوم.',
    'The demo day could not be loaded. Check that Heimdall is running.': 'تعذّر تحميل اليوم التجريبي. تأكد أن هايمدال يعمل.', 'The demo patients were removed.': 'تم حذف المريضات التجريبيات.',
    'They were not removed: the Heimdall service did not answer.': 'لم يتم الحذف: خدمة هايمدال لم تستجب.', 'The Heimdall service returned {n}.': 'ردت خدمة هايمدال بالرمز {n}.',

    // ---- music
    'Play music': 'تشغيل الموسيقى', 'Turn the music off': 'كتم الموسيقى', 'Welcome music': 'موسيقى الاستقبال', 'Choose the music': 'اختيار الموسيقى',
    'Quiet background music for visitors of the public pages. Choose the track, its volume, or turn it off.': 'موسيقى خلفية هادئة لزوار الصفحات العامة. اختر المقطوعة ومستوى الصوت، أو أوقفها.',
    'Music · Heimdall': 'الموسيقى · هايمدال', 'Music': 'الموسيقى', 'The music visitors hear': 'الموسيقى التي يسمعها الزوار',
    'It plays quietly on the home, contributors and sign-in pages, starting with the visitor’s first click. It never plays inside the clinic screen.':
      'تعمل بهدوء في الصفحة الرئيسية وفريق العمل وتسجيل الدخول، وتبدأ مع أول ضغطة من الزائر. ولا تعمل أبداً داخل شاشة العيادة.',
    'Play music for visitors': 'تشغيل الموسيقى للزوار', 'Volume': 'مستوى الصوت', '8 to 12% is comfortable for background music.': 'من 8 إلى 12% مستوى مريح لموسيقى الخلفية.',
    'Tracks': 'المقطوعات', 'Plays on the site': 'تعمل على الموقع', 'Use this one': 'استخدام هذه', 'Play {name} on the site': 'تشغيل {name} على الموقع', 'Title': 'العنوان', 'Listen': 'استماع', 'Stop': 'إيقاف',
    'No tracks yet. Add the first one below.': 'لا توجد مقطوعات بعد. أضف الأولى بالأسفل.', 'Add a track': 'إضافة مقطوعة', 'Choose a file': 'اختيار ملف',
    'MP3 or OGG, up to 15 MB. One to three minutes of calm music without singing works best. Use only music you have the right to publish.':
      'MP3 أو OGG حتى 15 ميجابايت. الأنسب موسيقى هادئة بلا غناء، من دقيقة إلى ثلاث دقائق. استخدم فقط ما لديك حق نشره.',
    'Saved. Visitors hear it from their next page.': 'تم الحفظ. سيسمعها الزوار من الصفحة التالية.', 'Title saved.': 'تم حفظ العنوان.', 'Volume saved.': 'تم حفظ مستوى الصوت.',
    'Music is on.': 'الموسيقى تعمل.', 'Music is off.': 'الموسيقى متوقفة.', 'Adding the track…': 'جارٍ إضافة المقطوعة…', 'Track added.': 'تمت إضافة المقطوعة.',
    'Track added. It is longer than three minutes, so pages load it more slowly.': 'تمت إضافة المقطوعة. مدتها أطول من ثلاث دقائق، لذلك سيكون تحميلها أبطأ.',
    'Remove {name}? The file is deleted from Heimdall.': 'حذف {name}؟ سيُحذف الملف من هايمدال.', 'This track could not be played.': 'تعذّر تشغيل هذه المقطوعة.', 'No such track.': 'هذه المقطوعة غير موجودة.',
    'The music must be an MP3 or OGG file.': 'يجب أن يكون الملف MP3 أو OGG.', 'The file is too large (at most 15 MB).': 'الملف كبير جداً (الحد 15 ميجابايت).', 'Title is required.': 'العنوان مطلوب.',
    'The list is full (20 tracks). Remove one first.': 'القائمة ممتلئة (20 مقطوعة). احذف واحدة أولاً.', 'Volume must be between 0 and 30.': 'مستوى الصوت يجب أن يكون من 0 إلى 30.',

    // ---- team editor
    'Team · Heimdall': 'الفريق · هايمدال', 'View the Contributors page': 'عرض صفحة فريق العمل', 'Who appears on the Contributors page': 'من يظهر في صفحة فريق العمل',
    'Changes show on the public page as soon as you save. Photos are cropped to the same 4:5 frame.': 'تظهر التغييرات في الصفحة العامة بمجرد الحفظ. تُقص كل الصور بنفس النسبة 4:5.',
    'Team members': 'أعضاء الفريق', 'Add a member': 'إضافة عضو', 'Choose a photo': 'اختيار صورة', 'Choose photo': 'اختيار صورة', 'Change photo': 'تغيير الصورة', 'Change the photo of {name}': 'تغيير صورة {name}',
    'Name': 'الاسم', 'Eng. First Last': 'م. الاسم الأول والأخير', 'Position': 'الدور', '(optional)': '(اختياري)', 'Leave empty for none': 'اتركه فارغاً إن لم يوجد', 'Add member': 'إضافة العضو',
    'Places on the page': 'الأماكن في الصفحة', 'Places without a member show “Coming soon”.': 'الأماكن التي ليس لها عضو يظهر فيها «قريباً».', 'Places': 'الأماكن',
    'Move {name} up': 'نقل {name} لأعلى', 'Move {name} down': 'نقل {name} لأسفل', 'No members yet. Add the first one below.': 'لا يوجد أعضاء بعد. أضف أول عضو بالأسفل.',
    'Sign in again.': 'سجّل الدخول مرة أخرى.', 'Saved {name}.': 'تم حفظ {name}.', '{name} removed.': 'تم حذف {name}.', 'Order saved.': 'تم حفظ الترتيب.', 'Member added.': 'تمت إضافة العضو.', 'Places saved.': 'تم حفظ عدد الأماكن.',
    'Remove {name} from the Contributors page? This deletes the photo too.': 'حذف {name} من صفحة فريق العمل؟ ستُحذف الصورة أيضاً.',
    'Frame the photo': 'ضبط الصورة', 'Drag to move. Use the slider to zoom. Head and shoulders work best.': 'اسحب للتحريك، واستخدم الشريط للتكبير. الأفضل أن يظهر الرأس والكتفان.',
    'Photo preview': 'معاينة الصورة', 'Zoom': 'التكبير', 'Use this photo': 'استخدام هذه الصورة',
    'That photo is larger than 15 MB. Choose a smaller one.': 'حجم الصورة أكبر من 15 ميجابايت. اختر صورة أصغر.', 'That file could not be read as an image.': 'تعذّرت قراءة الملف كصورة.',
    'Photo ready. Press Add member.': 'الصورة جاهزة. اضغط «إضافة العضو».', 'Photo ready. Press Save.': 'الصورة جاهزة. اضغط «حفظ».', 'No such team member.': 'هذا العضو غير موجود.',
    'Name is required.': 'الاسم مطلوب.', 'The photo must be a JPEG or PNG image.': 'يجب أن تكون الصورة JPEG أو PNG.', 'The photo is too large (at most 3 MB).': 'الصورة كبيرة جداً (الحد 3 ميجابايت).',
    'Places must be between 0 and 30.': 'عدد الأماكن يجب أن يكون من 0 إلى 30.', 'slots must be a number.': 'عدد الأماكن يجب أن يكون رقماً.'
  };

  const root = document.documentElement, KEY = 'heimdall.lang';
  const EN = new Map(Object.entries(AR).map(([en, ar]) => [ar, en]));
  const keyOf = new WeakMap();                                   // text node or element -> the English it was written with
  let lang = 'en';
  try { if (localStorage.getItem(KEY) === 'ar') lang = 'ar'; } catch { /* storage off: English, switchable for this visit */ }

  const has = k => Object.prototype.hasOwnProperty.call(AR, k);
  const tr = k => (lang === 'ar' && has(k) ? AR[k] : k);
  // Names, file names and numbers dropped into a sentence keep their own direction (Unicode isolates).
  const own = v => (/^[\d\s.,%+-]+$/.test(v) ? '\u2066' : '\u2068') + v + '\u2069';      // "0.38%" keeps its sign on the right
  const t = (k, vars) => (vars ? tr(k).replace(/\{(\w+)\}/g, (_, v) => (lang === 'ar' ? own(vars[v]) : vars[v])) : tr(k));

  const SKIP = 'script,style,[translate="no"]', ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const english = (known, now) => (known && (now === known || now === AR[known]) ? known : has(now) ? now : EN.get(now));

  function apply(scope = root) {
    const walk = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const now = n.nodeValue.trim().replace(/\s+/g, ' ');
      if (!now || n.parentElement.closest(SKIP)) continue;
      const k = english(keyOf.get(n), now);
      if (!k) continue;
      keyOf.set(n, k);
      if (tr(k) !== now) n.nodeValue = n.nodeValue.match(/^\s*/)[0] + tr(k) + n.nodeValue.match(/\s*$/)[0];
    }
    for (const el of scope.querySelectorAll('[placeholder],[title],[aria-label],[alt]')) {
      if (el.closest(SKIP)) continue;
      for (const a of ATTRS) {
        const now = el.getAttribute(a), k = now && english(null, now);
        if (k) el.setAttribute(a, tr(k));
      }
    }
    for (const b of scope.querySelectorAll('[data-lang]')) {
      b.textContent = lang === 'ar' ? 'English' : 'عربي';
      b.lang = lang === 'ar' ? 'en' : 'ar';
      b.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التحويل إلى العربية');
    }
  }

  function face() { root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr'; }

  function set(next) {
    lang = next === 'ar' ? 'ar' : 'en';
    try { localStorage.setItem(KEY, lang); } catch { /* this visit only */ }
    face();
    apply();
    document.dispatchEvent(new Event('langchange'));
  }

  face();
  document.addEventListener('DOMContentLoaded', () => apply());
  document.addEventListener('click', e => { if (e.target.closest('[data-lang]')) set(lang === 'ar' ? 'en' : 'ar'); });
  window.addEventListener('storage', e => { if (e.key === KEY && e.newValue && e.newValue !== lang) set(e.newValue); });   // other open tabs follow
  window.i18n = { t, apply, set, get lang() { return lang; }, get locale() { return lang === 'ar' ? 'ar-EG-u-nu-latn' : undefined; } };
})();
