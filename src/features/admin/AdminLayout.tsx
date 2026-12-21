import { Outlet } from 'react-router-dom';

/** Frame of the admin pages; they are reached from the "Admin panel" part of the menu. */
export default function AdminLayout() {
  return (
    <div className="mx-auto w-full max-w-[1440px] rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-3 shadow-sm sm:p-6">
      <Outlet />
    </div>
  );
}
