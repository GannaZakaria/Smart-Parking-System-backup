
using SmartPark.Models;

namespace SmartPark.DataStructures
{
    public class ParkingHistoryLinkedList
    {
        // Node represents one parking record
        private class Node
        {
            public ParkingRecord Data { get; set; }
            public Node? Next { get; set; }

            public Node(ParkingRecord data)
            {
                Data = data;
                Next = null;
            }
        }

        private Node? head;
        private Node? tail;

        public int Count { get; private set; }

        // Add a new record at the end
        public void AddLast(ParkingRecord record)
        {
            Node newNode = new Node(record);

            if (head == null)
            {
                head = newNode;
                tail = newNode;
            }
            else
            {
                tail!.Next = newNode;
                tail = newNode;
            }

            Count++;
        }

        // Get all parking records
        public List<ParkingRecord> GetAll()
        {
            List<ParkingRecord> records = new List<ParkingRecord>();

            Node? current = head;

            while (current != null)
            {
                records.Add(current.Data);
                current = current.Next;
            }

            return records;
        }
    }
}