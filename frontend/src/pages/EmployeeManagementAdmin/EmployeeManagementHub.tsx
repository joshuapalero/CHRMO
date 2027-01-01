import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUIStore } from '@/stores';
import { Plus } from 'lucide-react';

import DepartmentList, { DepartmentListRef } from '@/pages/EmployeeManagementAdmin/DepartmentListPage';
import PlantillaManagement, { PlantillaManagementRef } from '@/pages/EmployeeManagementAdmin/PlantillaManagementPage';
import EmployeeMemos, { AdminMemoPageRef } from '@/pages/EmployeeManagementAdmin/AdminMemoPage';
import InternalPoliciesPage from '@/pages/InternalPolicies/InternalPoliciesPage';
import ShiftTemplateManagement from '@/pages/EmployeeManagementAdmin/ShiftTemplateManagement';

import EmployeeList, { EmployeeListRef } from '@/pages/EmployeeManagementAdmin/EmployeeDirectoryPage';

interface OutletContext {
  sidebarOpen?: boolean;
}

interface Tab {
  id: string;
  label: string;
}

const EmployeeManagementHub: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const sidebarOpen = useUIStore((state) => state.sidebarOpen);

    // Refs for calling child functions
    const employeeRef = useRef<EmployeeListRef>(null);
    const departmentRef = useRef<DepartmentListRef>(null);
    const plantillaRef = useRef<PlantillaManagementRef>(null);
    const memoRef = useRef<AdminMemoPageRef>(null);

    // Get active tab from URL hash or default to 'employees'
    const [activeTab, setActiveTab] = useState<string>(() => {
        const hash = location.hash.replace('#', '');
        return ['employees', 'departments', 'plantilla', 'memos', 'policies'].includes(hash) ? hash : 'employees';
    });

    useEffect(() => {
        const hash = location.hash.replace('#', '');
        if (['employees', 'departments', 'plantilla', 'memos', 'policies'].includes(hash)) {
            setActiveTab(hash);
        }
    }, [location.hash]);

    const handleTabChange = (tabId: string): void => {
        setActiveTab(tabId);
        navigate(`#${tabId}`);
    };

    const handleAddClick = (): void => {
        if (activeTab === 'employees' && employeeRef.current) {
            employeeRef.current.openAddModal();
        } else if (activeTab === 'departments' && departmentRef.current) {
            departmentRef.current.openAddModal();
        } else if (activeTab === 'plantilla' && plantillaRef.current) {
            plantillaRef.current.openAddModal();
        } else if (activeTab === 'memos' && memoRef.current) {
            memoRef.current.openAddModal();
        }
    };

    const tabs: Tab[] = [
        { id: 'employees', label: 'Employees' },
        { id: 'departments', label: 'Departments' },
        { id: 'plantilla', label: 'Plantilla' },
        { id: 'memos', label: 'Memos' },
        { id: 'shifts', label: 'Shift Templates' },
        { id: 'policies', label: 'Policies' }
    ];

    const getAddButtonLabel = (): string => {
        switch (activeTab) {
            case 'employees': return 'Onboard Member';
            case 'departments': return 'Add Department';
            case 'plantilla': return 'New Position';
            case 'memos': return 'New Memo';
            default: return 'Add';
        }
    };

    return (
        <div className={`flex flex-col saas-card p-6 w-full overflow-hidden transition-[max-width] duration-200 ${!sidebarOpen ? 'max-w-[1600px] xl:max-w-[88vw]' : 'max-w-[1400px] xl:max-w-[77vw]'}`}>
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
                <div>
                    <h1 className="text-xl font-semibold text-zinc-950 tracking-tight">Employee management</h1>
                    <p className="text-sm text-zinc-600 mt-0.5">Manage your organization's workforce, departments, and plantilla</p>
                </div>

                {activeTab !== 'policies' && activeTab !== 'shifts' && (
                <button
                    type="button"
                    onClick={handleAddClick}
                    className="saas-btn saas-btn-primary text-sm"
                >
                    <Plus className="w-4 h-4" />
                    {getAddButtonLabel()}
                </button>
                )}
            </div>

            {/* Segmented Tab Navigation */}
            <div className="saas-tabs mb-6 w-full overflow-x-auto">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            type="button"
                            key={tab.id}
                            onClick={() => handleTabChange(tab.id)}
                            className={`saas-tab flex-1 whitespace-nowrap ${isActive ? 'saas-tab-active' : ''}`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Content Area */}
            <div className="w-full">
                {activeTab === 'employees' && <EmployeeList ref={employeeRef} hideHeader={true} />}
                {activeTab === 'departments' && <DepartmentList ref={departmentRef} hideHeader={true} />}
                {activeTab === 'plantilla' && <PlantillaManagement ref={plantillaRef} hideHeader={true} />}
                {activeTab === 'memos' && <EmployeeMemos ref={memoRef} hideHeader={true} />}
                {activeTab === 'shifts' && <ShiftTemplateManagement />}
                {activeTab === 'policies' && <InternalPoliciesPage hideHeader={true} />}
            </div>
        </div>
    );
};

export default EmployeeManagementHub;
