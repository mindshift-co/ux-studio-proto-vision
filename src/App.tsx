import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ShellBar,
  SideNavigation,
  SideNavigationItem,
  SideNavigationSubItem,
  Avatar,
  Button,
} from '@ui5/webcomponents-react';
import '@ui5/webcomponents-icons/dist/home.js';
import '@ui5/webcomponents-icons/dist/workflow-tasks.js';
import '@ui5/webcomponents-icons/dist/palette.js';
import '@ui5/webcomponents-icons/dist/puzzle.js';
import '@ui5/webcomponents-icons/dist/da.js';
import '@ui5/webcomponents-icons/dist/menu2.js';
import '@ui5/webcomponents-icons/dist/bar-chart.js';
import '@ui5/webcomponents-icons/dist/share-2.js';
import AppRoutes from '@/routes/index';
import JouleAssistant from '@/components/JouleAssistant/JouleAssistant';
import { useAppStore } from '@/store/appStore';
import './App.css';

function SapLogo(props: React.HTMLAttributes<HTMLImageElement>) {
  return (
    <img
      {...props}
      src="data:image/svg+xml,%3Csvg width='146' height='72' viewBox='0 0 146 72' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M0 72H73.5565L145.546 0H0V72Z' fill='url(%23paint0_linear_1574_7292)'/%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M86.3753 13.5383H72.0459V47.6042L59.5306 13.5278H47.1212L36.4377 42.0172C35.2941 34.8348 27.8824 32.3536 22.0235 30.4936C18.1624 29.2548 14.0647 27.4301 14.1177 25.4113C14.1494 23.7595 16.3165 22.2348 20.6047 22.4536C23.4882 22.6054 26.0294 22.8383 31.0906 25.2772L36.0671 16.6125C31.433 14.2654 25.0588 12.7795 19.8247 12.7725H19.793C13.6941 12.7725 8.61178 14.7489 5.46354 18.0066C3.28349 20.2445 2.0552 23.24 2.03649 26.3642C1.95531 30.7583 3.56825 33.8819 6.95648 36.3525C9.81531 38.4489 13.4718 39.8078 16.6977 40.8066C20.6753 42.0383 23.9224 43.1113 23.8835 45.3948C23.8611 46.2366 23.525 47.0397 22.9412 47.6466C21.9494 48.6701 20.4247 49.0583 18.3212 49.0936C14.2659 49.1783 11.2624 48.543 6.45884 45.7089L2.03649 54.5007C6.98725 57.3107 12.5791 58.7962 18.2718 58.8136H19.0165C24.0424 58.7254 28.1012 57.2925 31.3412 54.6807C31.5283 54.536 31.6941 54.3842 31.8671 54.2289L30.413 58.0583H43.4118L45.5965 51.416C48.0639 52.2345 50.6487 52.6435 53.2482 52.6266C55.7825 52.639 58.3028 52.2519 60.7165 51.4795L62.8341 58.0583H84.06V44.2936H88.6871C99.8788 44.2936 106.496 38.5936 106.496 29.0466C106.496 18.4195 100.066 13.5383 86.3753 13.5383ZM53.2624 42.7054C51.697 42.7149 50.1428 42.4423 48.6741 41.9007L53.2165 27.5748H53.2941L57.7588 41.943C56.3137 42.4487 54.7934 42.7064 53.2624 42.7054ZM87.2153 34.4713H84.06V22.9089H87.2153C91.4259 22.9089 94.7824 24.3207 94.7824 28.6054C94.7824 33.0525 91.4259 34.4536 87.2153 34.4536' fill='white'/%3E%3Cdefs%3E%3ClinearGradient id='paint0_linear_1574_7292' x1='72.7729' y1='0' x2='72.7729' y2='72' gradientUnits='userSpaceOnUse'%3E%3Cstop stop-color='%2300B8F1'/%3E%3Cstop offset='0.02' stop-color='%2301B6F0'/%3E%3Cstop offset='0.31' stop-color='%230D90D9'/%3E%3Cstop offset='0.58' stop-color='%231775C8'/%3E%3Cstop offset='0.82' stop-color='%231C65BF'/%3E%3Cstop offset='1' stop-color='%231E5FBB'/%3E%3C/linearGradient%3E%3C/defs%3E%3C/svg%3E"
      alt="SAP"
      style={{ height: 22 }}
    />
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const jouleOpen = useAppStore((s) => s.jouleOpen);
  const setJouleOpen = useAppStore((s) => s.setJouleOpen);
  const [sideNavCollapsed, setSideNavCollapsed] = useState(false);

  const isEditorPage = location.pathname.includes('/edit') || location.pathname.includes('/simulate');

  const handleNavClick = (e: { detail: { item: HTMLElement } }) => {
    const path = e.detail.item.dataset.path;
    if (path) navigate(path);
  };

  return (
    <div className="appLayout">
      <ShellBar
        primaryTitle="Orchestration Studio"
        logo={<SapLogo />}
        startButton={
          !isEditorPage ? (
            <Button
              icon="menu2"
              design="Transparent"
              onClick={() => setSideNavCollapsed((c) => !c)}
            />
          ) : undefined
        }
        profile={
          <Avatar initials="SM" colorScheme="Accent6" size="XS" />
        }
        assistant={
          <Button
            icon="da"
            tooltip="Joule"
            onClick={() => setJouleOpen(!jouleOpen)}
          />
        }
        showNotifications
        notificationsCount="3"
        showProductSwitch
        onLogoClick={() => navigate('/')}
        style={{ position: 'sticky', top: 0, zIndex: 100 }}
      />
      <div className="appBody">
        {!isEditorPage && (
          <SideNavigation
            className="sideNav"
            collapsed={sideNavCollapsed}
            onSelectionChange={handleNavClick}
          >
            <SideNavigationItem
              text="Dashboard"
              icon="home"
              data-path="/"
              selected={location.pathname === '/'}
            />
            <SideNavigationItem
              text="Analytics"
              icon="bar-chart"
              data-path="/analytics"
              selected={location.pathname === '/analytics'}
            />
            <SideNavigationItem
              text="Engagement Flows"
              icon="workflow-tasks"
              data-path="/flows"
              selected={location.pathname.startsWith('/flows')}
            />
            <SideNavigationItem
              text="Brand Center"
              icon="palette"
              data-path="/brand-center"
              selected={location.pathname === '/brand-center'}
            />
            <SideNavigationItem
              text="Asset Library"
              icon="puzzle"
              data-path="/asset-library"
              selected={location.pathname === '/asset-library'}
            >
              <SideNavigationSubItem
                text="Steps"
                data-path="/asset-library/steps"
                selected={location.pathname === '/asset-library/steps'}
              />
              <SideNavigationSubItem
                text="Messages"
                data-path="/asset-library/messages"
                selected={location.pathname === '/asset-library/messages'}
              />
              <SideNavigationSubItem
                text="Landing Pages"
                data-path="/asset-library/landing-pages"
                selected={location.pathname === '/asset-library/landing-pages'}
              />
              <SideNavigationSubItem
                text="Media"
                data-path="/asset-library/media"
                selected={location.pathname === '/asset-library/media'}
              />
              <SideNavigationSubItem
                text="Snippets"
                data-path="/asset-library/snippets"
                selected={location.pathname === '/asset-library/snippets'}
              />
            </SideNavigationItem>
            <SideNavigationItem
              text="System Map"
              icon="share-2"
              data-path="/system-map"
              selected={location.pathname === '/system-map'}
            />
          </SideNavigation>
        )}
        <div className="appContent">
          <AppRoutes />
        </div>
      </div>
      {!isEditorPage && jouleOpen && <JouleAssistant />}
    </div>
  );
}
