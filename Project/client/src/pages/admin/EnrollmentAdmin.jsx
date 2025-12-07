import { useState, useEffect } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Eye, RefreshCw, Search } from "lucide-react";
import { Link } from "react-router-dom";

export default function ClassSectionAdmin() {
  const [classSections, setClassSections] = useState([]);
  const [filteredSections, setFilteredSections] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [students, setStudents] = useState([]);

  // 📌 Lấy danh sách học phần
  const fetchClassSections = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/classsections");
      setClassSections(res.data);
      setFilteredSections(res.data);
    } catch (err) {
      console.error("Error fetching class sections", err);
    } finally {
      setLoading(false);
    }
  };

  // 📌 Xem chi tiết học phần
  const viewDetail = async (classId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/enrollments/class/${classId}`
      );
      setStudents(res.data.data);
      setDetail(classId);
    } catch (err) {
      console.error("Error fetching class detail", err);
    }
  };

  // 📌 Lọc theo từ khóa
  const handleSearch = (value) => {
    setSearchTerm(value);
    const filtered = classSections.filter((cls) => {
      const code = cls.classCode?.toLowerCase() || "";
      const course = cls.courseId?.name?.toLowerCase() || "";
      const teacher = cls.teacherId?.fullName?.toLowerCase() || "";
      return (
        code.includes(value.toLowerCase()) ||
        course.includes(value.toLowerCase()) ||
        teacher.includes(value.toLowerCase())
      );
    });
    setFilteredSections(filtered);
  };

  useEffect(() => {
    fetchClassSections();
  }, []);

  return (
    <div className="p-6">
      <Card className="shadow-xl border rounded-2xl">
        <CardHeader className="pb-2">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              📚 Quản lý học phần
            </CardTitle>

            {/* Ô tìm kiếm */}
            <div className="flex items-center gap-2 w-full sm:w-80">
              {/* <Search className="absolute ml-3 text-gray-400 h-4 w-4" /> */}
              <Input
                placeholder="🔍 Tìm kiếm theo mã lớp, môn học hoặc giảng viên..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <Button onClick={fetchClassSections} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" /> Tải lại
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <p className="text-center text-gray-500 mt-6">
              ⏳ Đang tải dữ liệu...
            </p>
          ) : filteredSections.length === 0 ? (
            <p className="text-center text-gray-500 mt-6">
              ⚠️ Không tìm thấy học phần nào.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead >STT</TableHead>
                  <TableHead className="w-[100px]">Mã lớp</TableHead>
                  <TableHead>Môn học</TableHead>
                  <TableHead>Giảng viên</TableHead>
                  <TableHead>Sĩ số</TableHead>
                  <TableHead className="text-center">Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSections.map((cls,i) => (
                  <TableRow key={cls._id} className="hover:bg-gray-50">
                    <TableCell>{i+1}</TableCell>
                    <TableCell className="font-medium">
                      {cls.classCode}
                    </TableCell>
                    <TableCell>{cls.courseId?.name}</TableCell>
                    <TableCell>{cls.teacherId?.fullName}</TableCell>
                    <TableCell>
                      {cls.currentStudents}/{cls.maxStudents}
                    </TableCell>
                    <TableCell className="text-center">
                      <Link
                        to={`/admin-dashboard/manager-enrollment/${cls._id}`}
                      >
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                          <Eye className="mr-1 h-4 w-4" /> Chi tiết
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {/* Chi tiết sinh viên */}
          {detail && (
            <div className="mt-6 p-4 border rounded-lg bg-gray-50">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-1">
                👨‍🎓 Sinh viên đã đăng ký
              </h3>
              {students.length === 0 ? (
                <p className="text-gray-600">⚠️ Chưa có sinh viên đăng ký.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>STT</TableHead>
                      <TableHead>Mã SV</TableHead>
                      <TableHead>Họ tên</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Trạng thái</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((en,index) => (
                      <TableRow key={en._id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{en.studentId?.studentCode}</TableCell>
                        <TableCell>{en.studentId?.fullName}</TableCell>
                        <TableCell>{en.studentId?.email}</TableCell>
                        <TableCell>{en.status}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
