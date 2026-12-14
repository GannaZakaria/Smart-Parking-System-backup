
using SmartPark.Models;

namespace SmartPark.DataStructures
{
    public class ParkingHistoryBST
    {
        // Node for searching by RecordId
        private class IdNode
        {
            public ParkingRecord Data { get; set; }
            public IdNode? Left { get; set; }
            public IdNode? Right { get; set; }

            public IdNode(ParkingRecord record)
            {
                Data = record;
            }
            
        }

        // Node for searching by PlateNumber
        private class PlateNode
        {
            public string PlateNumber { get; set; }
            public List<ParkingRecord> Records { get; set; }
            public PlateNode? Left { get; set; }
            public PlateNode? Right { get; set; }

            public PlateNode(ParkingRecord record)
            {
                PlateNumber = record.PlateNumber;
                Records = new List<ParkingRecord> { record };
            }
        }

        private IdNode? root;
        private PlateNode? plateRoot;

        // Insert record into both trees
        public void Insert(ParkingRecord record)
        {
            root = InsertById(root, record);
            plateRoot = InsertByPlate(plateRoot, record);
        }

        private IdNode InsertById(IdNode? node, ParkingRecord record)
        {
            if (node == null)
                return new IdNode(record);

            if (record.RecordId < node.Data.RecordId)
                node.Left = InsertById(node.Left, record);
            else if (record.RecordId > node.Data.RecordId)
                node.Right = InsertById(node.Right, record);

            return node;
        }

        private PlateNode InsertByPlate(PlateNode? node, ParkingRecord record)
        {
            if (node == null)
                return new PlateNode(record);

            int comparison = string.Compare(
                record.PlateNumber,
                node.PlateNumber,
                StringComparison.OrdinalIgnoreCase);

            if (comparison < 0)
                node.Left = InsertByPlate(node.Left, record);
            else if (comparison > 0)
                node.Right = InsertByPlate(node.Right, record);
            else
                node.Records.Add(record);

            return node;
        }

        // Search by RecordId
        public ParkingRecord? SearchById(int id)
        {
            IdNode? current = root;

            while (current != null)
            {
                if (id == current.Data.RecordId)
                    return current.Data;

                current = id < current.Data.RecordId
                    ? current.Left
                    : current.Right;
            }

            return null;
        }

        // Search all records by PlateNumber
        public List<ParkingRecord> SearchByPlate(string plate)
        {
            PlateNode? current = plateRoot;

            while (current != null)
            {
                int comparison = string.Compare(
                    plate,
                    current.PlateNumber,
                    StringComparison.OrdinalIgnoreCase);

                if (comparison == 0)
                    return current.Records;

                current = comparison < 0
                    ? current.Left
                    : current.Right;
            }

            return new List<ParkingRecord>();
        }
    }
}