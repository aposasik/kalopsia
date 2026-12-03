import { Channel } from '../../core/data/request-gateway';

/**
 * Η διεύθυνση που ανοίγει την απάντηση στον πελάτη, από το κανάλι που διάλεξε.
 * WhatsApp: wa.me με τον αριθμό σε διεθνή μορφή χωρίς + (69… → 3069…).
 * Viber: δεν έχει επίσημο link για συνομιλία με αριθμό, οπότε ανοίγει «προώθηση» με έτοιμο κείμενο.
 * Τηλέφωνο: tel: με +30.
 */
export function replyUrl(channel: Channel, phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  const international = digits.startsWith('30') ? digits : `30${digits}`;
  const text = encodeURIComponent(message);
  if (channel === 'whatsapp') {
    return `https://wa.me/${international}?text=${text}`;
  }
  if (channel === 'viber') {
    return `viber://forward?text=${text}`;
  }
  return `tel:+${international}`;
}
