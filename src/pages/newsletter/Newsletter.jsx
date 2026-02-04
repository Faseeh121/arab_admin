import { useState } from 'react';
import { Link } from 'react-router-dom';
import SubscribersList from './SubscribersList';
import NewsletterList from './NewsletterList';

const Newsletter = () => {
  const [activeTab, setActiveTab] = useState('campaigns');

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Newsletter Management</h1>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-8">
          <button
            onClick={() => setActiveTab('campaigns')}
            className={`pb-4 px-1 border-b-2 font-medium ${
              activeTab === 'campaigns'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📧 Campaigns
          </button>
          <button
            onClick={() => setActiveTab('subscribers')}
            className={`pb-4 px-1 border-b-2 font-medium ${
              activeTab === 'subscribers'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            👥 Subscribers
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'campaigns' && <NewsletterList />}
      {activeTab === 'subscribers' && <SubscribersList />}
    </div>
  );
};

export default Newsletter;
