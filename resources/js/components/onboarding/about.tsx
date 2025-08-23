import { Building, User } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import z from 'zod';
import CustomInput, { FormFieldType } from '../CustomInput';

const About = () => {
    const { control, watch } = useFormContext();
    const accountType = watch('about.accountType');

    return (
        <div>
            <h2 className="font-bold">Tell us more about yourself</h2>
            <div className="form-container">
                <div className="space-y-6">
                    <CustomInput
                        fieldType={FormFieldType.RADIO}
                        formControl={control}
                        name="about.accountType"
                        radioValues={[
                            { item: 'Business', icon: Building },
                            { item: 'Individual', icon: User },
                        ]}
                        label="What are you?"
                    />
                    {accountType == 'business' ? (
                        <>
                            <CustomInput
                                fieldType={FormFieldType.INPUT}
                                formControl={control}
                                name="about.businessName"
                                label="What's your business' name?"
                                placeholder="Eg. Chatbot Corporation"
                            />
                            <CustomInput
                                fieldType={FormFieldType.RADIO}
                                formControl={control}
                                name="about.businessTeamSize"
                                radioValues={[{ item: '1-10' }, { item: '10-100' }, { item: '100-1000' }, { item: '1000+' }]}
                                label="How many people does your business employ?"
                                className="justify-center"
                                hideRadioButton
                            />
                        </>
                    ) : (
                        <>
                            <CustomInput
                                fieldType={FormFieldType.INPUT}
                                formControl={control}
                                name="brandName"
                                label="What's your brand's name?"
                                placeholder="Eg. Chatbot Brand"
                            />
                            <CustomInput
                                fieldType={FormFieldType.RADIO}
                                formControl={control}
                                name="brandCategory"
                                radioValues={[{ item: 'Freelancing' }, { item: 'E-Commerce' }, { item: 'Education' }, { item: 'Other' }]}
                                label="What does your brand do?"
                                className="justify-center"
                                hideRadioButton
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default About;
