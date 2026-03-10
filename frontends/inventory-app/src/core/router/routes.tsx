import { Routes, Route } from 'react-router-dom';
import { Layout } from '@shared/components/layout/Layout';
import {
  HomePage,
  NotFoundPage,
  PropertiesPage,
  PropertyDetailPage,
  InspectionsPage,
  InspectionFormPage,
  InspectionDetailPage,
  RoomDetailPage,
  SignaturePage,
} from '@/pages';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public route - no Layout (no sidebar/header) */}
      <Route path="sign/:token" element={<SignaturePage />} />

      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="properties" element={<PropertiesPage />} />
        <Route path="properties/:id" element={<PropertyDetailPage />} />
        <Route path="inspections" element={<InspectionsPage />} />
        <Route path="inspections/new" element={<InspectionFormPage />} />
        <Route path="inspections/:id" element={<InspectionDetailPage />} />
        <Route path="inspections/:inspectionId/rooms/:roomId" element={<RoomDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
