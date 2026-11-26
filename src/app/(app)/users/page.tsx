import {AdminOnly} from '@/components/common/AdminOnly';
import {UsersPage} from '@/components/users/UsersPage';
export default function Page(){return <AdminOnly><UsersPage/></AdminOnly>;}