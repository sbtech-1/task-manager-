import {AdminOnly} from '@/components/common/AdminOnly';
import {ReportsPage} from '@/components/reports/ReportsPage';
export default function Page(){return <AdminOnly><ReportsPage/></AdminOnly>;}