/* 求人サイトの試作（デモ）で使うデータです。求人・法人・人物はすべて架空です。
   欄の名前は、できるだけTwentyの求人（jobOpening）の欄に合わせています。 */
window.DEMO = {
  roles: [
    { key: "kanri", label: "施設長・管理者・本部" },
    { key: "saseki", label: "サービス提供責任者" },
    { key: "soudanin", label: "生活相談員" },
    { key: "caremane", label: "ケアマネジャー" },
    { key: "eigyo", label: "入居相談・営業" }
  ],
  areas: [
    { key: "osaka-city", label: "大阪市" },
    { key: "osaka-pref", label: "大阪府（大阪市以外）" },
    { key: "hyogo", label: "兵庫県" },
    { key: "kyoto", label: "京都府" },
    { key: "nara", label: "奈良県" }
  ],

  jobs: [
    {
      id: "a1", visibility: "public",
      lastVerifiedAt: "2026-12-01", verificationMethod: "法人の採用ご担当に電話で確認",
      roleKey: "kanri", areaKey: "osaka-city",
      occupation: "施設長", employmentType: "正社員", serviceName: "住宅型有料老人ホーム",
      prefecture: "大阪府", city: "大阪市城東区",
      publishedTitle: "開設5年目の住宅型有料老人ホームで、施設長を担う方",
      publishedSubtitle: "入居が安定し、次の5年を一緒につくる段階。本部が毎月伴走します",
      annualIncomeMinimum: 560, annualIncomeMaximum: 680, salaryMinimum: 34, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["本部が毎月伴走", "年間休日120日", "夜勤なし"],
      companyName: "医療法人A会（仮称）", facilityName: "ホームA（仮称）", recruiterOwner: "キャリアアドバイザーA（仮称）",
      summary: ["入居者40名・職員28名のホームの運営全体", "前任は本部へ異動。引き継ぎは1か月", "年収560万〜680万円（法人から提示）"],
      recruitmentBackground: "前任の施設長が、本部のエリア担当になるための後任の募集です。欠員の補充ではなく、体制を一段上げるための採用です。",
      jobDescription: ["ホームの運営全体（入居・職員・収支）", "職員との面談と育成、シフトの最終確認", "ご家族・ケアマネ・医療機関との連携"],
      workplace: {
        holidays: "年間休日120日。希望休は月3日まで",
        overtime: "月平均10時間ほど（法人の勤怠の記録から）",
        values: "「できることを奪わない」介護。朝の申し送りで、一人ずつの「できた」を共有しています",
        atmosphere: "30〜40代の職員が中心。リーダー層は穏やかで、意見が言いやすい雰囲気です",
        hardParts: "入居者の重度化が進み、看取りが年に数件あります。夜間の急な呼び出しは月1回ほどです",
        relationships: "介護主任と看護リーダーの連携は良好です。前任が育てたリーダー2名が支えます",
        staffing: "介護職22名・看護職4名・事務2名",
        ehr: "あり（タブレットで記録）",
        careLevel: "平均要介護度2.8"
      },
      managerInterview: [
        { who: "本部 エリア部長（仮称）", q: "次の施設長に期待することは？", a: "数字も大事ですが、職員が辞めないホームを続けてほしい。そのための相談には、本部が必ず乗ります。" }
      ],
      caComment: "前任の方と2回お会いしました。引き継ぎの準備が丁寧で、本部の関わり方も具体的です。初めて施設長になる方にも合うと感じています。",
      terms: {
        contract: "正社員（期間の定めなし）",
        salaryDescription: "年収560万〜680万円（月給34万円〜＋賞与年2回）",
        workingHours: "9:00〜18:00（休憩60分）",
        holidays: "年間休日120日",
        dutiesInitial: "住宅型有料老人ホームの施設長業務",
        dutiesScope: "法人が運営する介護事業所の管理業務",
        placeInitial: "ホームA（仮称）　大阪市城東区",
        placeScope: "大阪府内の法人の事業所",
        trialPeriod: "3か月（条件の変更なし）",
        renewalCap: "なし（期間の定めがないため）",
        smokingMeasure: "敷地内禁煙",
        insurance: "雇用保険・労災保険・健康保険・厚生年金",
        qualifications: "介護福祉士、または介護施設での管理の経験3年以上"
      },
      voices: [{ who: "入社2年目・介護主任（仮称）", text: "前の職場より、相談したことが形になるのが早いです。" }],
      visits: [{ date: "2026-11-20", text: "キャリアアドバイザーAが訪問。施設長・介護主任と面談し、夕方の申し送りを見学" }],
      faq: [
        { q: "施設長は初めてでも応募できますか？", a: "できます。主任やリーダーとして職員をまとめた経験があれば、ご相談ください。" },
        { q: "見学はできますか？", a: "できます。担当が日程を調整します。" }
      ]
    },

    {
      id: "a2", visibility: "public",
      lastVerifiedAt: "2026-11-28", verificationMethod: "法人の採用ご担当にメールで確認",
      roleKey: "kanri", areaKey: "osaka-pref",
      occupation: "管理者", employmentType: "正社員", serviceName: "デイサービス",
      prefecture: "大阪府", city: "堺市",
      publishedTitle: "定員30名のデイサービスで、管理者として現場とチームをまとめる方",
      publishedSubtitle: "送迎や記録の流れの見直しなど、改善を任せたい事業所です",
      annualIncomeMinimum: null, annualIncomeMaximum: null, salaryMinimum: 30, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["日曜定休", "残業少なめ", "管理者手当あり"],
      companyName: "株式会社B（仮称）", facilityName: "デイサービスB（仮称）", recruiterOwner: "キャリアアドバイザーB（仮称）",
      summary: ["定員30名・職員12名", "生活相談員を兼ねる日があります", "月給30万円〜（年収は法人から未提示）"],
      recruitmentBackground: "",
      jobDescription: ["デイサービスの運営とシフト管理", "利用者・ご家族・ケアマネとの連絡", "送迎と記録の流れの見直し"],
      workplace: {
        holidays: "日曜定休＋週1日（シフト制）", overtime: "月5時間ほど（法人からの申告）",
        values: "", atmosphere: "", hardParts: "", relationships: "",
        staffing: "介護職8名・看護職2名・送迎2名", ehr: "なし（紙の記録。来年度に切り替えの予定）", careLevel: ""
      },
      managerInterview: [],
      caComment: "法人から求人の内容をいただいた段階です。訪問はこれからです。",
      terms: {
        contract: "正社員（期間の定めなし）",
        salaryDescription: "月給30万円〜（管理者手当3万円を含む）、賞与あり（実績による）",
        workingHours: "8:30〜17:30（休憩60分）",
        holidays: "日曜＋週1日",
        dutiesInitial: "デイサービスの管理者業務",
        dutiesScope: "法人の通所介護事業所の管理・相談業務",
        placeInitial: "デイサービスB（仮称）　堺市",
        placeScope: "変更なし",
        trialPeriod: "3か月",
        renewalCap: "なし（期間の定めがないため）",
        smokingMeasure: "屋内禁煙",
        insurance: "雇用保険・労災保険・健康保険・厚生年金",
        qualifications: "介護福祉士、または社会福祉主事任用資格"
      },
      voices: [], visits: [], faq: []
    },

    {
      id: "a3", visibility: "public",
      lastVerifiedAt: "2026-11-30", verificationMethod: "事業所を訪問し、管理者と面談して確認",
      roleKey: "saseki", areaKey: "osaka-city",
      occupation: "サービス提供責任者", employmentType: "正社員", serviceName: "訪問介護",
      prefecture: "大阪府", city: "大阪市淀川区",
      publishedTitle: "訪問介護のサービス提供責任者として、ヘルパーさんが辞めない事業所を支える方",
      publishedSubtitle: "直行直帰のヘルパーさんが多い事業所。調整役のサ責を増やします",
      annualIncomeMinimum: null, annualIncomeMaximum: null, salaryMinimum: 27, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["電動自転車を貸与", "土日休みも選べる", "サ責3名体制へ"],
      companyName: "株式会社C（仮称）", facilityName: "訪問介護C（仮称）", recruiterOwner: "キャリアアドバイザーB（仮称）",
      summary: ["利用者約60名・ヘルパー25名", "サ責2名に1名を増やす募集", "月給27万円〜"],
      recruitmentBackground: "利用者が増え、サ責2名では調整が追いつかなくなったための増員です。",
      jobDescription: ["訪問介護計画書の作成と見直し", "ヘルパーさんのシフト調整と同行", "ケアマネとの連絡、担当者会議への出席"],
      workplace: {
        holidays: "土日休み、または平日2日（選べます）",
        overtime: "月15時間ほど（法人の勤怠の記録から）",
        values: "ヘルパーさんの声を、毎週の短い会議で必ず拾う",
        atmosphere: "40〜50代のヘルパーさんが中心で、事務所はにぎやかです",
        hardParts: "急な欠勤の穴を埋めるため、サ責が自分で訪問に入る日があります（月2〜3回）",
        relationships: "管理者とサ責は年が近く、相談しやすい関係です",
        staffing: "管理者1名・サ責2名（＋今回の1名）・登録ヘルパー25名",
        ehr: "あり（スマホで記録）",
        careLevel: ""
      },
      managerInterview: [
        { who: "管理者（仮称）", q: "どんな方に来てほしいですか？", a: "段取りが得意な方より、ヘルパーさんの話を最後まで聞ける方。段取りは一緒に覚えれば大丈夫です。" }
      ],
      caComment: "事務所を訪問し、管理者とサ責のお二人に会いました。ヘルパーさんへの電話の口調がやわらかく、居心地の良さが伝わってきました。",
      terms: {
        contract: "正社員（期間の定めなし）",
        salaryDescription: "月給27万円〜（サ責手当2万円を含む）、賞与年2回",
        workingHours: "9:00〜18:00（休憩60分）",
        holidays: "週休2日（土日または平日）",
        dutiesInitial: "サービス提供責任者の業務",
        dutiesScope: "法人の訪問介護事業所の業務全般",
        placeInitial: "訪問介護C（仮称）　大阪市淀川区",
        placeScope: "大阪市内の法人の事業所",
        trialPeriod: "なし",
        renewalCap: "なし（期間の定めがないため）",
        smokingMeasure: "屋内禁煙",
        insurance: "雇用保険・労災保険・健康保険・厚生年金",
        qualifications: "介護福祉士、または実務者研修＋実務の経験"
      },
      voices: [{ who: "入社1年目・サ責（仮称）", text: "前の職場では一人で抱えていた調整を、ここでは3人で分けられます。" }],
      visits: [{ date: "2026-11-27", text: "キャリアアドバイザーBが事務所を訪問。管理者・サ責と面談" }],
      faq: [{ q: "自転車に乗れないと難しいですか？", a: "回るエリアが狭いので、徒歩とバスでも回れます。面談でご相談ください。" }]
    },

    {
      id: "a4", visibility: "public",
      lastVerifiedAt: "2026-11-27", verificationMethod: "施設長に電話で確認",
      roleKey: "kanri", areaKey: "osaka-pref",
      occupation: "副施設長", employmentType: "正社員", serviceName: "グループホーム",
      prefecture: "大阪府", city: "豊中市",
      publishedTitle: "2ユニットのグループホームで、副施設長として施設長を支える方",
      publishedSubtitle: "将来の施設長候補として、まずは右腕から",
      annualIncomeMinimum: 450, annualIncomeMaximum: 520, salaryMinimum: 28, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["施設長の候補", "少人数でじっくり", "研修費は法人が負担"],
      companyName: "社会福祉法人D会（仮称）", facilityName: "グループホームD（仮称）", recruiterOwner: "キャリアアドバイザーA（仮称）",
      summary: ["2ユニット18名", "2年後をめどに施設長を任せたい", "年収450万〜520万円（法人から提示）"],
      recruitmentBackground: "施設長が来年、法人の新しいホームの立ち上げに移るため、その後任を育てる募集です。",
      jobDescription: ["ユニットリーダーのまとめ役", "シフトと記録の確認", "施設長と一緒に、家族会・運営推進会議の準備"],
      workplace: {
        holidays: "月9日（シフト制）", overtime: "月10時間ほど",
        values: "", atmosphere: "", hardParts: "夜勤があります（月3〜4回）", relationships: "",
        staffing: "介護職16名", ehr: "", careLevel: "平均要介護度2.5"
      },
      managerInterview: [],
      caComment: "施設長と電話でお話ししました。訪問は12月中の予定です。",
      terms: {
        contract: "正社員（期間の定めなし）",
        salaryDescription: "年収450万〜520万円（月給28万円〜＋賞与）",
        workingHours: "シフト制（日勤 9:00〜18:00／夜勤 17:00〜翌10:00）",
        holidays: "月9日",
        dutiesInitial: "グループホームの副施設長業務（夜勤を含む）",
        dutiesScope: "法人のグループホームの管理業務",
        placeInitial: "グループホームD（仮称）　豊中市",
        placeScope: "豊中市・吹田市の法人の事業所",
        trialPeriod: "3か月",
        renewalCap: "なし（期間の定めがないため）",
        smokingMeasure: "敷地内禁煙",
        insurance: "雇用保険・労災保険・健康保険・厚生年金",
        qualifications: "介護福祉士、認知症介護実践者研修（入社後の受講でも可）"
      },
      voices: [], visits: [], faq: []
    },

    {
      id: "s1", visibility: "private",
      lastVerifiedAt: "2026-11-29", verificationMethod: "理事長と面談して確認",
      roleKey: "kanri", areaKey: "osaka-pref",
      occupation: "施設長候補", employmentType: "正社員", serviceName: "特別養護老人ホーム",
      prefecture: "大阪府", city: "北摂エリア",
      publishedTitle: "【非公開】北摂の特別養護老人ホームで、施設長候補を探しています（年収600万円〜）",
      publishedSubtitle: "1年後の施設長就任を見すえた採用です",
      annualIncomeMinimum: 600, annualIncomeMaximum: null, salaryMinimum: null, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["1年後に施設長", "理事長と直接話せる"],
      recruiterOwner: "キャリアアドバイザーA（仮称）",
      summary: ["定員80名の特別養護老人ホーム", "1年後の施設長就任を見すえた採用", "年収600万円〜（法人から提示）"],
      caComment: "理事長と直接お話ししました。現場を大切にする方で、施設長には「職員の声を経営につなぐ人」を求めています。",
      locked: ["給与の内訳・勤務時間・休日などの詳しい条件", "理事長との面談の機会（限定オファー）"]
    },

    {
      id: "s2", visibility: "private",
      lastVerifiedAt: "2026-11-25", verificationMethod: "事業部長に電話で確認",
      roleKey: "kanri", areaKey: "osaka-city",
      occupation: "本部マネージャー", employmentType: "正社員", serviceName: "介護事業部（有料老人ホーム）",
      prefecture: "大阪府", city: "大阪市内",
      publishedTitle: "【非公開】介護事業部の本部マネージャー（複数のホームの統括）（年収700万円〜）",
      publishedSubtitle: "事業部長の直属で、5つのホームを見る役割です",
      annualIncomeMinimum: 700, annualIncomeMaximum: null, salaryMinimum: null, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["5ホームを統括", "事業部長の直属"],
      recruiterOwner: "キャリアアドバイザーB（仮称）",
      summary: ["有料老人ホーム5か所の統括", "事業部長の直属", "年収700万円〜（法人から提示）"],
      caComment: "急がない採用だからこそ、法人の考えに合う方とじっくり会いたい、とのことです。",
      locked: ["給与の内訳・勤務時間・休日などの詳しい条件", "事業部長との面談の機会（限定オファー）"]
    },

    {
      id: "a5", visibility: "public",
      lastVerifiedAt: null, verificationMethod: "",
      roleKey: "soudanin", areaKey: "hyogo",
      occupation: "生活相談員", employmentType: "正社員", serviceName: "特別養護老人ホーム",
      prefecture: "兵庫県", city: "尼崎市",
      publishedTitle: "特別養護老人ホームの生活相談員（入退所の調整を任せたい方）",
      publishedSubtitle: "相談員2名体制。ケアマネの資格を活かしたい方も",
      annualIncomeMinimum: null, annualIncomeMaximum: null, salaryMinimum: 26, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["相談員2名体制", "ケアマネ資格を活かせる", "夜勤なし"],
      companyName: "社会福祉法人E会（仮称）", facilityName: "特別養護老人ホームE（仮称）", recruiterOwner: "キャリアアドバイザーC（仮称）",
      summary: ["定員70名の特別養護老人ホーム", "入退所の調整と、ご家族の窓口", "月給26万円〜"],
      recruitmentBackground: "", jobDescription: ["入退所の調整", "ご家族・ケアマネ・病院との連絡"],
      workplace: { holidays: "", overtime: "", values: "", atmosphere: "", hardParts: "", relationships: "", staffing: "", ehr: "", careLevel: "" },
      managerInterview: [],
      caComment: "募集が続いているか、いま法人に確認しています。確認が取れるまで、応募の受付を止めています。",
      terms: {
        contract: "正社員（期間の定めなし）", salaryDescription: "月給26万円〜", workingHours: "", holidays: "",
        dutiesInitial: "生活相談員の業務", dutiesScope: "", placeInitial: "特別養護老人ホームE（仮称）　尼崎市", placeScope: "",
        trialPeriod: "", renewalCap: "", smokingMeasure: "", insurance: "", qualifications: "社会福祉士、社会福祉主事任用資格など"
      },
      voices: [], visits: [], faq: []
    },

    {
      id: "a6", visibility: "public",
      lastVerifiedAt: "2026-11-26", verificationMethod: "事業所の管理者に電話で確認",
      roleKey: "caremane", areaKey: "nara",
      occupation: "ケアマネジャー", employmentType: "正社員", serviceName: "居宅介護支援",
      prefecture: "奈良県", city: "奈良市",
      publishedTitle: "居宅介護支援のケアマネジャー（担当件数を無理に増やさない事業所）",
      publishedSubtitle: "一人あたりの担当は35件まで。主任ケアマネへの道もあります",
      annualIncomeMinimum: null, annualIncomeMaximum: null, salaryMinimum: 29, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["担当は35件まで", "主任ケアマネの研修を支援", "直行直帰OK"],
      companyName: "株式会社F（仮称）", facilityName: "ケアプランセンターF（仮称）", recruiterOwner: "キャリアアドバイザーC（仮称）",
      summary: ["ケアマネ4名の事業所", "担当件数の上限を法人で決めています", "月給29万円〜"],
      recruitmentBackground: "退職ではなく、地域からの依頼が増えたための増員です。",
      jobDescription: ["ケアプランの作成とモニタリング", "サービス担当者会議の運営", "給付管理"],
      workplace: {
        holidays: "土日祝休み", overtime: "月8時間ほど（法人からの申告）",
        values: "", atmosphere: "", hardParts: "月末の給付管理の時期は、事務作業が集中します", relationships: "",
        staffing: "主任ケアマネ1名・ケアマネ3名・事務1名", ehr: "あり（ケアプランの作成ソフト）", careLevel: ""
      },
      managerInterview: [],
      caComment: "管理者と電話でお話ししました。担当件数の上限を守る理由を、とても丁寧に説明してくださいました。",
      terms: {
        contract: "正社員（期間の定めなし）",
        salaryDescription: "月給29万円〜（資格手当を含む）、賞与年2回",
        workingHours: "9:00〜18:00（休憩60分）",
        holidays: "土日祝",
        dutiesInitial: "居宅介護支援専門員の業務",
        dutiesScope: "法人の居宅介護支援事業所の業務",
        placeInitial: "ケアプランセンターF（仮称）　奈良市",
        placeScope: "変更なし",
        trialPeriod: "3か月",
        renewalCap: "なし（期間の定めがないため）",
        smokingMeasure: "屋内禁煙",
        insurance: "雇用保険・労災保険・健康保険・厚生年金",
        qualifications: "介護支援専門員"
      },
    },

    {
      id: "a7", visibility: "public",
      lastVerifiedAt: "2026-11-29", verificationMethod: "法人の営業部長に電話で確認",
      roleKey: "eigyo", areaKey: "osaka-city",
      occupation: "入居相談員", employmentType: "正社員", serviceName: "介護付き有料老人ホーム（3か所）",
      prefecture: "大阪府", city: "大阪市北区",
      publishedTitle: "介護付き有料老人ホームの入居相談員（現場の経験を、ご家族の相談に活かす仕事）",
      publishedSubtitle: "病院やケアマネからの相談を受け、見学から入居までを支えます",
      annualIncomeMinimum: null, annualIncomeMaximum: null, salaryMinimum: 28, salaryMaximum: null, salaryType: "月給",
      sellingPoints: ["現場の経験を活かせる", "夜勤なし", "車の運転は不要"],
      companyName: "株式会社G（仮称）", facilityName: "ホームG（仮称）ほか2か所", recruiterOwner: "キャリアアドバイザーC（仮称）",
      summary: ["3つのホームの入居相談の窓口", "介護の現場の経験を活かせる仕事", "月給28万円〜"],
      recruitmentBackground: "ホームが3か所に増え、入居相談の窓口を2名にするための増員です。",
      jobDescription: ["病院・ケアマネ・ご家族からの入居の相談", "見学の案内と、入居までの手続き", "地域の病院や居宅介護支援事業所へのあいさつ回り"],
      workplace: {
        holidays: "週休2日（土日のどちらか＋平日1日）", overtime: "月10時間ほど（法人からの申告）",
        values: "", atmosphere: "", hardParts: "入居の目標の件数があります。目標は、本人と上司で話して決めます", relationships: "",
        staffing: "入居相談員1名（＋今回の1名）・各ホームに施設長", ehr: "", careLevel: ""
      },
      managerInterview: [
        { who: "営業部長（仮称）", q: "介護の現場から来る方に期待することは？", a: "ご家族の不安を、現場の言葉で受け止められること。営業の型は、入ってから覚えれば大丈夫です。" }
      ],
      caComment: "法人の営業部長と電話でお話ししました。現場の経験を大事にしている法人で、職種を変えたい方の最初の一歩に合うと感じています。",
      terms: {
        contract: "正社員（期間の定めなし）",
        salaryDescription: "月給28万円〜、賞与年2回、入居の実績による手当あり",
        workingHours: "9:00〜18:00（休憩60分）",
        holidays: "週休2日（土日のどちらか＋平日1日）",
        dutiesInitial: "有料老人ホームの入居相談・営業",
        dutiesScope: "法人の事業所の相談・営業の業務",
        placeInitial: "ホームG（仮称）　大阪市北区",
        placeScope: "大阪府内の法人の事業所",
        trialPeriod: "3か月",
        renewalCap: "なし（期間の定めがないため）",
        smokingMeasure: "屋内禁煙",
        insurance: "雇用保険・労災保険・健康保険・厚生年金",
        qualifications: "介護の現場の経験（資格は問いません）"
      },
      voices: [], visits: [],
      faq: [{ q: "営業の経験がなくても大丈夫ですか？", a: "大丈夫です。最初の3か月は、営業部長が同行します。" }]
    }
  ],

  articles: {
    shisetsucho: {
      title: "施設長・管理者の転職ガイド（大阪・関西）",
      kind: "職種別キャリアガイド",
      lead: "施設長・管理者の求人を見るときに、何を確かめればよいか。面談で何を聞けばよいか。キャリア相談でよく出る迷いをもとにまとめました。",
      byline: "文：スパークルキャリア（試作）　監修の表示：検討中",
      sections: [
        { h: "この記事でわかること", items: ["施設の種類で変わる、施設長・管理者の仕事の範囲", "求人を見るときの3つのポイント", "面談で聞いておきたい5つのこと"] },
        { h: "施設の種類で変わる仕事の範囲", rows: [
          ["特別養護老人ホーム", "入居者・職員の数が多く、法人の本部や理事会との調整が増えます"],
          ["有料老人ホーム", "入居と収支への責任が大きく、入居の相談に関わることもあります"],
          ["グループホーム", "少人数で、現場に近い立場です。夜勤に入ることもあります"],
          ["デイサービス", "送迎・記録・相談の流れを整える役割です。生活相談員を兼ねることもあります"]
        ] },
        { h: "求人を見るときの3つのポイント", items: ["確認日：いつ・何で募集を確かめた情報か", "募集の背景：欠員の補充か、体制を上げるための採用か", "変更の範囲：あとから業務や勤務地が変わる可能性は、どこまでか"] },
        { h: "面談で聞いておきたい5つのこと", items: ["どこまで任されるか（決められること・相談が要ること）", "本部にどう相談できるか", "経営者との距離（会う頻度・話し方）", "評価のされ方（何を見られるか）", "研修（入社後に学べること）"] },
        { h: "迷っている段階でも", p: "転職するか決めていない段階でも、相談できます。求人を見る前に、今の職場で続ける道も含めて一緒に考えます。" }
      ]
    },
    sairyou: {
      title: "施設長・管理職が「裁量があって経営に関われる」ポジションを見分ける方法",
      kind: "キャリア相談でよく聞かれる質問から",
      lead: "キャリア相談で、施設長・管理職の方からよく聞かれる質問の一つです。求人票の言葉だけでは見分けにくいところを、質問ごとにまとめました。",
      byline: "キャリアアドバイザーA（仮称）が、キャリア相談の記録から整理　監修の表示：検討中",
      source: "出典：スパークルキャリアのキャリア相談の記録（本番では、人数と期間を書きます）",
      sections: [
        { q: "「裁量がある」は、求人票で分かりますか？", a: "求人票の言葉だけでは分かりにくいです。「決められること」と「相談が要ること」を、面談で具体的に聞くのが確実です。",
          items: ["職員の採用とシフト", "備品や修繕の支出", "利用料や加算の方針", "どこから本部や理事会の承認が要るか"] },
        { q: "経営に関われるかは、何で見分けますか？", a: "収支や稼働の数字を誰が見て、どの会議で決めているかで見分けます。施設長がその会議に出ているかが目安です。",
          p: "「数字は本部が管理し、施設長は現場に専念する」という法人もあります。どちらが良い悪いではなく、ご自身が望む関わり方と合うかを確かめます。" },
        { q: "経営者との距離は、面談で聞いてもいいですか？", a: "聞いて大丈夫です。会う頻度や相談のしかたを聞くと、入ってからの働き方が想像しやすくなります。" },
        { q: "求人の「募集の背景」は、なぜ大事ですか？", a: "欠員の補充か、体制を上げるための採用かで、任される範囲が変わるからです。このサイトでは、求人ごとに募集の背景を書いています。" },
        { q: "迷っている段階でも、相談できますか？", a: "できます。今の職場で任される範囲を広げる道も含めて、一緒に考えます。" }
      ]
    }
  },

  questions: [
    { q: "年収を保ったまま、または上げて転職できますか？", a: "求人によります。このサイトでは、法人から年収の提示がある求人だけ年収を載せています。今の年収を伺ったうえで、担当が見通しをお伝えします。" },
    { q: "裁量があって、経営に関われるポジションはありますか？", a: "あります。ただ、求人票の言葉だけでは見分けにくいので、見分け方を記事にまとめました。", link: ["#/guide/sairyou", "見分け方の記事を読む"] },
    { q: "子育てや家庭と両立できる管理職の求人はありますか？", a: "あります。休みや残業は、法人の勤怠の記録や申告をもとに書いています。" },
    { q: "施設長の経験は、本部や他の業界でどう評価されますか？", a: "行き先によって、評価のされ方が変わります。キャリア相談で、これまでの経験を一緒に整理します。" },
    { q: "自分の市場価値を知りたいのですが。", a: "キャリア相談でお伝えします。転職するか決めていない段階でも大丈夫です。" },
    { q: "現場の経験は、入居相談などの営業職で活かせますか？", a: "活かせる場面が多い仕事です。向き不向きも含めて、面談でお話しします。", link: ["#/job/a7", "入居相談員の求人を見る"] }
  ],

  articlePlans: [
    "施設長・管理職が「裁量があって経営に関われる」ポジションを見分ける方法（試作あり）",
    "施設長の経験は、どこで・どう評価されるか",
    "関西で年収を保ったまま、日勤・土日休みの管理職へ移れるか",
    "現場の経験は、入居相談員や福祉用具の営業でどう活きるか",
    "50代の施設長・管理職の転職で、短い在籍期間をどう伝えるか"
  ],

  decisions: [
    "非公開求人の法人名は、キャリア相談のときにお伝えする（先に今の勤め先を伺う）",
    "年収は、法人から提示があるときだけ出す。ほかは月給（時給）で出す",
    "スカウト登録は4項目（名前・連絡先・役職・府県）＋個人情報の同意",
    "写真なしでも成り立つ形で始め、本物の写真だけを足していく",
    "最初の連絡は1営業日以内（社内の目安は当日）",
    "公開のはじめは当番が受け、担当が決まった求人から担当が受ける",
    "「担当に聞いてみる」も、相談の入口として数える"
  ],
  undecided: ["確認日の運用（だれが・いつ確かめるか）", "載せる求人の範囲", "受付時間の表記", "サイトを置くドメイン"],

  fieldMap: [
    ["確認日", "lastVerifiedAt", "have"],
    ["何で確認したか", "—", "new"],
    ["公開・非公開", "webPublishPermission", "have"],
    ["題名・サブタイトル", "publishedTitle / publishedSubtitle", "have"],
    ["年収（法人から提示があるときだけ）", "annualIncomeMinimum / annualIncomeMaximum", "have"],
    ["月給（時給）", "salaryMinimum / salaryMaximum", "have"],
    ["職種・雇用形態・施設の種類・勤務地", "occupation / employmentType / serviceName / prefecture・city", "have"],
    ["売り3つ", "jobFeatures（から3つ選ぶ）", "have"],
    ["法人名・施設名（非公開は出さない）", "法人・施設のつながり", "have"],
    ["担当", "recruiterOwner", "have"],
    ["要点", "jobOpportunityPrPoint", "have"],
    ["募集の背景", "recruitmentBackground", "have"],
    ["任される範囲", "jobDescription", "have"],
    ["休み・残業・大切にしていること", "holidays / overtime / companyPrPoint", "have"],
    ["雰囲気・大変なところ・人間関係（大変なところは法人の確認つき）", "—", "new"],
    ["職員体制・電子カルテ・平均要介護度", "—", "new"],
    ["施設の責任者に聞きました・訪問の記録・担当コメント", "—", "new"],
    ["給与の内訳・勤務時間・休日・試用期間", "salaryDescription / workingHours / holidays / trialPeriod", "have"],
    ["業務・就業場所の変更の範囲", "—", "law"],
    ["受動喫煙を防ぐ措置", "—", "law"],
    ["有期契約の更新上限", "—", "law"],
    ["加入保険・応募資格", "insuranceBenefits / applicationQualifications", "have"],
    ["入社した方の声（本人の同意つき）", "—", "new"],
    ["よくある質問", "—", "new"]
  ],
  neverShown: [
    ["採用上の気になる点", "potentialHiringIssues"],
    ["人物像のメモ", "characterPersona"],
    ["採用の決め手になる方", "hrAuthority / decisionMaker"],
    ["年齢・性別", "ageMinimum / ageMaximum / preferredGender"]
  ],
  legal: [
    "いつ時点の情報かを示す（確認日）。終わった求人はすぐ外す（職業安定法・2022年10月〜）",
    "業務・就業場所の変更の範囲、有期契約の更新上限を書く（2024年4月〜）",
    "就業場所の受動喫煙を防ぐ措置を、中身まで書く（2020年4月〜）",
    "年齢・性別で限る書き方をしない（例外にあたるときは理由を書く）",
    "許可番号や、手数料・返戻金などの情報は、本番ではHPの該当ページから見られるようにする",
    "フォームには、個人情報の取り扱いへの同意を置く"
  ]
};
