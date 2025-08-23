import { useFormContext } from 'react-hook-form';
import z from 'zod';
import CustomInput, { FormFieldType } from '../CustomInput';

const Organization = () => {
    const { control } = useFormContext();

    return (
        <div>
            <h2 className="font-bold">Create an organization</h2>
            <div className="form-container">
                <div className="space-y-6">
                    <CustomInput
                        fieldType={FormFieldType.INPUT}
                        formControl={control}
                        name="organization.organizationName"
                        label="Organization Name"
                        placeholder="Eg. Chatbot Organization"
                    />
                    <CustomInput
                        fieldType={FormFieldType.TEXTAREA}
                        formControl={control}
                        name="organization.organizationDescription"
                        label="Organization Description (Optional)"
                        placeholder="Eg. I am an event chatbot organization"
                    />
                </div>
            </div>
        </div>
    );
};

export default Organization;
