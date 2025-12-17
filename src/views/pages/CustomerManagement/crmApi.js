export async function addCRMActivity({
  TicketID = '',
  CustomerID,
  CallReason,
  CustomerResponse: Reachability,
  Comment,
  AdminUser,
  CallOutcome = '',
  NextAction = '',
}) {
  const url =
    'https://script.google.com/macros/s/AKfycbxMr5OGy6B-_1LgTzwNhM5AEt2Ub0E4cQBpultQi_QDoVDGBe-hXOdJCCMRtekOU_Fj/exec' +
    '?action=addCRMActivity' +
    `&TicketID=${encodeURIComponent(TicketID)}` +
    `&CustomerID=${encodeURIComponent(CustomerID)}` +
    `&AdminUser=${encodeURIComponent(AdminUser)}` +
    `&Comment=${encodeURIComponent(Comment)}` +
    `&Call%20Reason=${encodeURIComponent(CallReason)}` +
    `&Customer%20Response=${encodeURIComponent(Reachability)}` +
    `&Call%20Outcome=${encodeURIComponent(CallOutcome)}` +
    `&Next%20Action=${encodeURIComponent(NextAction)}` +
    `&Comment=${encodeURIComponent(Comment)}`
  const res = await fetch(url, {
    method: 'GET',
    mode: 'cors',
    headers: {
      'Accept': 'application/json',
    }
  })
  return res.json()
}
