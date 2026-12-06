export interface OfficialStudentSeed {
  studentCode: string;
  fullName: string;
  className: string;
  password: string;
}

export const OFFICIAL_ROSTER_VERSION = 'official-38-v1';

export function normalizeStudentCode(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .trim()
    .slice(0, 24)
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
}

/**
 * Official classroom roster of 38 Grade 4 students.
 * Passwords are stored strictly as 4-character strings so leading zeros
 * (0189, 0968, 0668, 0107) are always preserved verbatim.
 */
export const OFFICIAL_STUDENTS_ROSTER: readonly OfficialStudentSeed[] = [
  { studentCode: 'HS01', fullName: 'Trần Ngọc Gia An', className: '4A', password: '8150' },
  { studentCode: 'HS02', fullName: 'Huỳnh An Bình', className: '4A', password: '9144' },
  { studentCode: 'HS03', fullName: 'Lê Nguyễn Quỳnh Chi', className: '4A', password: '6266' },
  { studentCode: 'HS04', fullName: 'Trương Đông Dương', className: '4A', password: '2616' },
  { studentCode: 'HS05', fullName: 'Nguyễn Minh Hậu', className: '4A', password: '8406' },
  { studentCode: 'HS06', fullName: 'Nguyễn Huy Hoàng', className: '4A', password: '7577' },
  { studentCode: 'HS07', fullName: 'Đậu Minh Hoàng', className: '4A', password: '2440' },
  { studentCode: 'HS08', fullName: 'Phùng Hoàng Đức Huy', className: '4A', password: '5628' },
  { studentCode: 'HS09', fullName: 'Trần Kiến Khang', className: '4A', password: '1418' },
  { studentCode: 'HS10', fullName: 'Nguyễn Quang Phúc Khang', className: '4A', password: '5836' },
  { studentCode: 'HS11', fullName: 'Phạm Ngân Khánh', className: '4A', password: '2949' },
  { studentCode: 'HS12', fullName: 'Nguyễn Minh Khôi', className: '4A', password: '8786' },
  { studentCode: 'HS13', fullName: 'Hoàng Mỹ Lan Khuê', className: '4A', password: '2245' },
  { studentCode: 'HS14', fullName: 'Nguyễn Thiên Lạc', className: '4A', password: '8876' },
  { studentCode: 'HS15', fullName: 'Huỳnh Ngọc Thùy Linh', className: '4A', password: '1379' },
  { studentCode: 'HS16', fullName: 'Nguyễn Hà My', className: '4A', password: '0189' },
  { studentCode: 'HS17', fullName: 'Lê Nhật Nam', className: '4A', password: '7398' },
  { studentCode: 'HS18', fullName: 'Nguyễn Thị Kim Nga', className: '4A', password: '3910' },
  { studentCode: 'HS19', fullName: 'Trần Hoàng Khải Nguyên', className: '4A', password: '3225' },
  { studentCode: 'HS20', fullName: 'Ngô Thiên Phước', className: '4A', password: '5415' },
  { studentCode: 'HS21', fullName: 'Nguyễn Tấn Sang', className: '4A', password: '5169' },
  { studentCode: 'HS22', fullName: 'Nguyễn Tấn Tài', className: '4A', password: '6247' },
  { studentCode: 'HS23', fullName: 'Trương Thị Thanh Tâm', className: '4A', password: '4507' },
  { studentCode: 'HS24', fullName: 'Nguyễn Trần Hương Thảo', className: '4A', password: '0968' },
  { studentCode: 'HS25', fullName: 'Cù An Thuyên', className: '4A', password: '6873' },
  { studentCode: 'HS26', fullName: 'Nguyễn Lê Minh Toàn', className: '4A', password: '0668' },
  { studentCode: 'HS27', fullName: 'Lê Ngọc Bảo Trâm', className: '4A', password: '9299' },
  { studentCode: 'HS28', fullName: 'Phan Ngọc Nhã Trang', className: '4A', password: '1650' },
  { studentCode: 'HS29', fullName: 'Nguyễn Đức Trường', className: '4A', password: '1674' },
  { studentCode: 'HS30', fullName: 'Võ Hoàng Thảo Vy', className: '4A', password: '1015' },
  { studentCode: 'HS31', fullName: 'Nguyễn Tùng Chi', className: '4A', password: '7716' },
  { studentCode: 'HS32', fullName: 'Huỳnh Xuân Đăng', className: '4A', password: '5343' },
  { studentCode: 'HS33', fullName: 'Nguyễn Hoàng Nguyên Khang', className: '4A', password: '2341' },
  { studentCode: 'HS34', fullName: 'Trần Kỉnh Lân', className: '4A', password: '0107' },
  { studentCode: 'HS35', fullName: 'Trần Hoàng Trường Nam', className: '4A', password: '1952' },
  { studentCode: 'HS36', fullName: 'Lê Bảo An Nhiên', className: '4A', password: '7971' },
  { studentCode: 'HS37', fullName: 'Hoàng Nhã Phương', className: '4A', password: '6380' },
  { studentCode: 'HS38', fullName: 'Vũ Triệu Minh Tú', className: '4A', password: '8080' },
] as const;
