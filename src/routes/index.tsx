import { Routes, Route } from 'react-router-dom';
import Dashboard from '@/pages/Dashboard/Dashboard';
import EngagementFlows from '@/pages/EngagementFlows/EngagementFlows';
import FlowDisplay from '@/pages/FlowDisplay/FlowDisplay';
import FlowEditor from '@/pages/FlowEditor/FlowEditor';
import BrandCenter from '@/pages/BrandCenter/BrandCenter';
import MessagePreview from '@/pages/MessagePreview/MessagePreview';
import FlowActivation from '@/pages/FlowActivation/FlowActivation';
import AssetLibrary from '@/pages/AssetLibrary/AssetLibrary';
import StepsPage from '@/pages/AssetLibrary/pages/StepsPage';
import MessagesPage from '@/pages/AssetLibrary/pages/MessagesPage';
import LandingPagesPage from '@/pages/AssetLibrary/pages/LandingPagesPage';
import MediaPage from '@/pages/AssetLibrary/pages/MediaPage';
import SnippetsPage from '@/pages/AssetLibrary/pages/SnippetsPage';
import ChannelEditor from '@/pages/ChannelEditor/ChannelEditor';
import FlowSimulation from '@/pages/FlowSimulation/FlowSimulation';
import Analytics from '@/pages/Analytics/Analytics';
import SystemMap from '@/pages/SystemMap/SystemMap';
import JoulePage from '@/pages/Joule/JoulePage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/joule" element={<JoulePage />} />
      <Route path="/analytics" element={<Analytics />} />
      <Route path="/flows" element={<EngagementFlows />} />
      <Route path="/flows/:id" element={<FlowDisplay />} />
      <Route path="/flows/:id/edit" element={<FlowEditor />} />
      <Route path="/flows/:id/edit/channel/:nodeId/:channel" element={<ChannelEditor />} />
      <Route path="/flows/:id/simulate" element={<FlowSimulation />} />
      <Route path="/flows/:id/preview" element={<MessagePreview />} />
      <Route path="/flows/:id/activate" element={<FlowActivation />} />
      <Route path="/brand-center" element={<BrandCenter />} />
      <Route path="/asset-library" element={<AssetLibrary />} />
      <Route path="/asset-library/steps" element={<StepsPage />} />
      <Route path="/asset-library/messages" element={<MessagesPage />} />
      <Route path="/asset-library/landing-pages" element={<LandingPagesPage />} />
      <Route path="/asset-library/media" element={<MediaPage />} />
      <Route path="/asset-library/snippets" element={<SnippetsPage />} />
      <Route path="/system-map" element={<SystemMap />} />
      <Route path="/system-map/focus" element={<SystemMap />} />
    </Routes>
  );
}
