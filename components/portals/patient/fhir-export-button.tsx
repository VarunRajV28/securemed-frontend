'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileJson, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

// Mock FHIR data
const generateMockFHIRData = () => ({
    resourceType: 'Bundle',
    id: `bundle-${Date.now()}`,
    type: 'document',
    timestamp: new Date().toISOString(),
    total: 13,
    entry: [
        {
            fullUrl: 'urn:uuid:P12345',
            resource: {
                resourceType: 'Patient',
                id: 'P12345',
                name: [{ use: 'official', family: 'Doe', given: ['John'] }],
                gender: 'male',
                birthDate: '1985-06-15',
            },
        },
        {
            fullUrl: 'urn:uuid:visit-001',
            resource: {
                resourceType: 'Encounter',
                id: 'visit-001',
                status: 'finished',
                class: { system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode', code: 'AMB', display: 'ambulatory' },
                subject: { reference: 'Patient/P12345' },
                period: { start: '2025-01-15' },
            },
        },
        {
            fullUrl: 'urn:uuid:dx-001',
            resource: {
                resourceType: 'Condition',
                id: 'dx-001',
                clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: 'active' }] },
                code: { coding: [{ system: 'http://hl7.org/fhir/sid/icd-10', code: 'I10', display: 'Essential Hypertension' }] },
                subject: { reference: 'Patient/P12345' },
                recordedDate: '2024-06-15',
            },
        },
    ],
});

interface ExportState {
    status: 'idle' | 'loading' | 'success' | 'error';
    message?: string;
    resourceCount?: number;
}

export default function FHIRExportButton() {
    const [exportState, setExportState] = useState<ExportState>({ status: 'idle' });

    const handleExport = async () => {
        setExportState({ status: 'loading' });

        try {
            // Simulate export delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            const fhirData = generateMockFHIRData();
            const blob = new Blob([JSON.stringify(fhirData, null, 2)], { type: 'application/fhir+json' });

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `medical-history-FHIR-${Date.now()}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            setExportState({
                status: 'success',
                message: 'Medical history exported successfully',
                resourceCount: fhirData.total,
            });

            // Reset to idle after 5 seconds
            setTimeout(() => {
                setExportState({ status: 'idle' });
            }, 5000);
        } catch (error) {
            setExportState({
                status: 'error',
                message: error instanceof Error ? error.message : 'Export failed',
            });

            // Reset to idle after 5 seconds
            setTimeout(() => {
                setExportState({ status: 'idle' });
            }, 5000);
        }
    };

    return (
        <div className="space-y-3">
            <Button
                onClick={handleExport}
                disabled={exportState.status === 'loading'}
                variant="outline"
                className="flex items-center gap-2 w-full sm:w-auto"
            >
                {exportState.status === 'loading' ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Exporting...
                    </>
                ) : (
                    <>
                        <FileJson className="h-4 w-4" />
                        Download Medical History (FHIR)
                    </>
                )}
            </Button>

            {/* Export Status Message */}
            {exportState.status === 'success' && (
                <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 animate-in fade-in slide-in-from-top-1">
                    <CheckCircle className="h-4 w-4" />
                    <span>
                        {exportState.message}
                        {exportState.resourceCount && ` (${exportState.resourceCount} resources)`}
                    </span>
                </div>
            )}

            {exportState.status === 'error' && (
                <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{exportState.message}</span>
                </div>
            )}

            {/* FHIR Info */}
            <p className="text-xs text-muted-foreground">
                Export your complete medical history in HL7 FHIR R4 format.
                This includes visits, diagnoses, lab results, and medications.
            </p>
        </div>
    );
}
