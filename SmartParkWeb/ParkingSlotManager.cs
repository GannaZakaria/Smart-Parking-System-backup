//RAWAN
namespace SmartPark
{
    public class ParkingSlotManager
    {
        private readonly ParkingSlot[] _slots;

        public ParkingSlotManager(string zones = "ABCD", int perZone = 15)
        {
            _slots = new ParkingSlot[zones.Length * perZone];
            int index = 0;
            foreach (char z in zones)
                for (int i = 1; i <= perZone; i++)
                    _slots[index++] = new ParkingSlot(z, i);
        }

        public int Total => _slots.Length;
        public int AvailableCount => _slots.Count(s => s.Status == SlotStatus.Available);
        public int OccupiedCount  => _slots.Count(s => s.Status == SlotStatus.Occupied);
        public int ReservedCount  => _slots.Count(s => s.Status == SlotStatus.Reserved);
        public int FullPercent    => (OccupiedCount + ReservedCount) * 100 / Total;

        public ParkingSlot[] GetAllSlots() => _slots;
        public ParkingSlot? FindSlot(string id) => _slots.FirstOrDefault(s => s.Id == id);

        public ParkingSlot? AssignSlot(string plate)
        {
            var slot = _slots.FirstOrDefault(s => s.Status == SlotStatus.Available);
            if (slot == null) return null;
            slot.Status = SlotStatus.Occupied;
            slot.PlateNumber = plate;
            return slot;
        }

        public bool ReleaseSlot(string id)
        {
            var slot = FindSlot(id);
            if (slot == null) return false;
            slot.Status = SlotStatus.Available;
            slot.PlateNumber = null;
            return true;
        }

        public bool ReserveSlot(string id)
        {
            var slot = FindSlot(id);
            if (slot == null || slot.Status != SlotStatus.Available) return false;
            slot.Status = SlotStatus.Reserved;
            return true;
        }

        public bool SetStatus(string id, SlotStatus status)
        {
            var slot = FindSlot(id);
            if (slot == null) return false;
            slot.Status = status;
            if (status == SlotStatus.Available) slot.PlateNumber = null;
            return true;
        }
    }
}
//RAWAN