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
  AttentionPointsPage,
  AttentionPointReviewPage,
  RoomDetailPage,
} from '@/pages';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="properties" element={<PropertiesPage />} />
        <Route path="properties/:id" element={<PropertyDetailPage />} />
        <Route path="inspections" element={<InspectionsPage />} />
        <Route path="inspections/new" element={<InspectionFormPage />} />
        <Route path="inspections/:id" element={<InspectionDetailPage />} />
        <Route path="attention-points" element={<AttentionPointsPage />} />
        <Route path="attention-points/:id/review" element={<AttentionPointReviewPage />} />
        <Route path="inspections/:inspectionId/rooms/:roomId" element={<RoomDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
