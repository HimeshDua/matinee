# Loaf, week of 10 March 2031

Loaf is ordering software for small bakeries. Team: Mina (support), Tom (backend), Priya (frontend), Idris (ops).

- Mon: Mina gets 6 reports from bakeries. A customer orders one cake and the bakery gets the order three or four times. Bakers bake too much. One bakery made 11 lemon tarts for one order on Saturday.
- Mon to Tue: Tom thinks it is people double clicking. Adds a guard on the button. Still happens on Tuesday noon.
- Wed: Priya sits with a baker for a morning and sees that the bakery's tablet loses wifi when the oven door is open (it stands between the tablet and the router). The app gets no answer, so it sends the order again. And again.
- Thu: fix is live (release 4.2, PR 311, Tom and Priya). Every order carries a number now, and a second order with the same number is thrown away. Checked with 3 bakeries on Friday, no doubles since.
- Also live this week: opening hours can differ per day (PR 305, Priya), prices with half cents are rounded right (PR 307, Tom), the printed list has big letters (PR 309, asked for by a baker with bad eyes), login page loads faster (PR 310).
- Built, NOT switched on: orders by phone call. It waits for the legal text.
- Idris: we lost 40 minutes on Thursday night, disk full on the reporting machine. No orders lost. Alarm added.
- Next week: invoices.
