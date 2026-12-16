import { ReplyChannels } from "../../core/data/request-gateway";

/**
 * Φτιάχνει τη διεύθυνση που ανοίγει την απάντηση στον πελάτη, από το κανάλι που διάλεξε.
 * WhatsApp: wa.me με τον αριθμό σε διεθνή μορφή χωρίς + (69… → 3069…).
 * Viber: δεν έχει επίσημο link για συνομιλία με αριθμό, οπότε ανοίγει «προώθηση» με έτοιμο κείμενο.
 * Τηλέφωνο: tel: με +30.
 * @param channel Το κανάλι που διάλεξε ο πελάτης
 * @param phone Το τηλέφωνο του πελάτη
 * @param message Το έτοιμο κείμενο της απάντησης
 * @returns Η διεύθυνση που θα ανοίξει
 */
export function replyUrl(channel: ReplyChannels, phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  const international = digits.startsWith("30") ? digits : `30${digits}`;
  const text = encodeURIComponent(message);
  if (channel === ReplyChannels.WHATSAPP) {
    return `https://wa.me/${international}?text=${text}`;
  }
  if (channel === ReplyChannels.VIBER) {
    return `viber://forward?text=${text}`;
  }
  return `tel:+${international}`;
}
