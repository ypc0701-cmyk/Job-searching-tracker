# Career Hub 與 Google Calendar 整合提案

## 事件辨識與確認

在 Application 顯示待確認的事件，來源為職缺截止日、面試欄位，以及使用者主動選取的 JD 或 Notes 段落。區分投遞截止、測驗截止、電話初篩、主管面談、技術面試、終面及後續聯絡。發布日、工作起始日、年資及泛稱的流程不自動建議排入。每輪面試各有獨立事件，修改求職狀態不會自行新增或刪除事件。

顯示原文片段、公司、職稱、類別、日期、起訖時間、來源時區與本地預覽。只有日期的截止日可選全天，結束日為次日。只有日期的面試請使用者補齊時間。相對日期、時區不明、夏令時間切換與多個候選時段要求確認。限定一個時刻的截止日提示實際截止時刻，不自行假定當日午夜。

## 寫入流程

1. 在 Application 點 Add to Google Calendar，確認預覽。預填網頁方案需到 Google 按儲存，無法確認是否成功。直接寫入優先採 Google Calendar API。
2. 首次使用才請求 OAuth，既有 Firebase 登入不視為行事曆授權。註冊正式站和測試站來源。若目標是主要日曆，評估 calendar.events.owned 權限，該權限可讀寫使用者擁有的日曆事件。若可接受獨立求職日曆，優先考慮 calendar.app.created。權杖只留在記憶體，拒絕授權仍可儲存求職紀錄。
3. 經確認才用 events.insert。僅傳標題、時間、使用者選定的地點或會議連結與提醒。預設不傳履歷、JD、私人備註或邀請收件者。採 IANA 時區。不要將線上會議網址寫入可公開的職缺頁。
4. 以使用者和職缺為界保存獨立事件 ID、類別、時間、時區、calendarId、googleEventId、htmlLink、etag、同步狀態。建立前產生符合 API 格式的穩定 ID，重試時沿用並核對；同職缺不同輪次不可共用 ID。
5. 成功後顯示 Open in Calendar。使用者確認改期後以原 ID 更新，有衝突先重讀並核對。外部刪除、授權失效及網路中斷提供重新連結或重試。首版單向更新，封存職缺不刪日曆。
6. 測試跨日、夏令時間、全天事件、重複點擊、斷線、切換帳號、改期及撤回授權，使用測試日曆，不操作真實面試。

[事件與時區](https://developers.google.com/workspace/calendar/api/concepts/events-calendars) · [OAuth 權限](https://developers.google.com/workspace/calendar/api/auth) · [新增事件](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert)
