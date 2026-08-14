/**
 * Time Slot and Business Hours Utility
 * Generates and formats time slots based on clinic operating hours
 */

export interface TimeSlotOption {
  value: string; // e.g. "09:00 ص" or "04:00 p"
  label: string; // e.g. "09:00 صباحاً"
  hour24: number;
  minute: number;
}

/**
 * Generate slots array between startHour and endHour
 * @param startHour string e.g. "09:00" or number 9
 * @param endHour string e.g. "22:00" or number 22
 * @param intervalMinutes interval in minutes (default 30)
 */
export function generateTimeSlots(
  startHourStr: string = '09:00',
  endHourStr: string = '22:00',
  intervalMinutes: number = 30
): string[] {
  const startParts = (startHourStr || '09:00').split(':').map(Number);
  const endParts = (endHourStr || '22:00').split(':').map(Number);

  const startMinutes = (startParts[0] || 9) * 60 + (startParts[1] || 0);
  const endMinutes = (endParts[0] || 22) * 60 + (endParts[1] || 0);

  const slots: string[] = [];
  const interval = Math.max(10, intervalMinutes || 30);

  for (let current = startMinutes; current <= endMinutes; current += interval) {
    const totalHours = Math.floor(current / 60);
    const mins = current % 60;
    const isPM = totalHours >= 12;
    let hour12 = totalHours % 12;
    if (hour12 === 0) hour12 = 12;

    const formattedHour = String(hour12).padStart(2, '0');
    const formattedMins = String(mins).padStart(2, '0');
    const period = isPM ? 'م' : 'ص';

    slots.push(`${formattedHour}:${formattedMins} ${period}`);
  }

  return slots;
}

/**
 * Normalize time slot for comparison (handles "04:00 p", "04:00 م", "4:00 PM", etc.)
 */
export function normalizeTimeSlot(slotStr: string): string {
  if (!slotStr) return '';
  return slotStr
    .trim()
    .toLowerCase()
    .replace('صباحا', 'ص')
    .replace('صباحاً', 'ص')
    .replace('مساء', 'م')
    .replace('مساءً', 'م')
    .replace('am', 'ص')
    .replace('pm', 'م')
    .replace('a', 'ص')
    .replace('p', 'م')
    .replace(/\s+/g, ' ');
}

/**
 * Check if two slot representations match
 */
export function isSlotMatching(slotA?: string, slotB?: string): boolean {
  if (!slotA || !slotB) return false;
  if (slotA === slotB) return true;
  return normalizeTimeSlot(slotA) === normalizeTimeSlot(slotB);
}
