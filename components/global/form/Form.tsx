import React, { useState } from 'react';
import Script from 'next/script';
import styles from './Form.module.scss';
import Button from 'components/global/button/Button';
import Dropdown from 'components/global/form/Dropdown';
import { useRouter } from 'next/router';
import useGoogleAdsTracking from 'hooks/useGoogleAdsTracking';

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void | Promise<void>) => void;
      execute: (
        siteKey: string,
        options: { action: string }
      ) => Promise<string>;
    };
  }
}

const RECAPTCHA_SRC = `https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`;

const getRecaptchaToken = (): Promise<string> =>
  new Promise((resolve) => {
    if (!window.grecaptcha) {
      resolve('');
      return;
    }
    window.grecaptcha.ready(() => {
      window
        .grecaptcha!.execute(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!, {
          action: 'contact',
        })
        .then(resolve);
    });
  });

const withTimeout = <T,>(
  promise: Promise<T>,
  ms: number,
  fallback: T
): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeout = new Promise<T>((resolve) => {
    timeoutId = setTimeout(() => resolve(fallback), ms);
  });
  return Promise.race([promise, timeout]).finally(() =>
    clearTimeout(timeoutId)
  );
};

interface FormProps {
  vehicles?: {
    data?: any[];
  };
}

const companyOptions = [
  {
    label: 'US Government',
    subOptions: [
      'US Military',
      'Federal Govt.',
      'State Govt.',
      'County Govt.',
      'City Govt.',
      'Other',
    ],
  },
  {
    label: 'Foreign Government',
    subOptions: ['Military Sector', 'Non-Military Sector'],
  },
  'Business/Corporate',
  {
    label: 'Private/Individual',
    subOptions: ['US Resident', 'Non-US Resident'],
  },
  'Broker',
  'NGO',
  'Other',
];

const inquiryOptions = [
  {
    label: 'Personal Protection',
    subOptions: [
      'SUVs',
      'Sedans',
      'Pickup trucks',
      'Vans',
      'All of the above',
      'Other',
    ],
  },
  {
    label: 'Desired Rental Period',
    subOptions: [
      'Short Term (1 to 3 days)',
      'Medium Term (4 to 8 days)',
      'Long Term (9 or more days)',
      'Lease (3 months or longer)',
    ],
  },
  'Parts & Accessories',
  'Warranty Related',
  'Becoming a Dealer',
  'Employment Opportunities',
  'Other',
];

const preferredContactOptions = [
  'Mobile',
  'Landline',
  'Email',
  'Text',
  'WhatsApp',
];

const hearOptions = [
  {
    label: 'Social Media',
    subOptions: [
      'YouTube',
      'Instagram',
      'TikTok',
      'Facebook',
      'X (Twitter)',
      'LinkedIn',
      'WeChat',
      'Snapchat',
      'Reddit',
      'Other',
    ],
  },
  {
    label: 'Search Engines',
    subOptions: ['Google', 'Bing', 'Yahoo', 'DuckDuckGo', 'Baidu', 'Other'],
  },
  {
    label: 'AI',
    subOptions: [
      'Gemini',
      'ChatGPT',
      'Claude',
      'CoPilot',
      'Grok',
      'Perplexity',
      'Meta AI',
      'Mistral',
      'DeepSeek',
    ],
  },
  'Trade Show',
  'Referral',
  'Repeat Customer',
  'Third-Party Review',
  'I already know about Alpine Armoring',
  'Via "ArmoredVehicles.com" site',
  'duPont Registry',
  'News Outlet',
  'Other Publication',
  'Friend',
  'Other',
];

const stateOptions = [
  'Alabama',
  'Alaska',
  'Arizona',
  'Arkansas',
  'California',
  'Colorado',
  'Connecticut',
  'Delaware',
  'Florida',
  'Georgia',
  'Hawaii',
  'Idaho',
  'Illinois',
  'Indiana',
  'Iowa',
  'Kansas',
  'Kentucky',
  'Louisiana',
  'Maine',
  'Maryland',
  'Massachusetts',
  'Michigan',
  'Minnesota',
  'Mississippi',
  'Missouri',
  'Montana',
  'Nebraska',
  'Nevada',
  'New Hampshire',
  'New Jersey',
  'New Mexico',
  'New York',
  'North Carolina',
  'North Dakota',
  'Ohio',
  'Oklahoma',
  'Oregon',
  'Pennsylvania',
  'Rhode Island',
  'South Carolina',
  'South Dakota',
  'Tennessee',
  'Texas',
  'Utah',
  'Vermont',
  'Virginia',
  'Washington',
  'West Virginia',
  'Wisconsin',
  'Wyoming',
];

const Form: React.FC<FormProps> = ({ vehicles }) => {
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [mobile, setMobile] = useState('');
  const [company, setCompany] = useState('');
  const [state, setState] = useState('');
  const [message, setMessage] = useState('');

  const [inquiry, setInquiry] = useState('');
  const [preferredContact, setPreferredContact] = useState('');
  const [hear, setHear] = useState('');

  const [mileage, setMileage] = useState('');
  const [driverNeeded, setDriverNeeded] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [vehicleModel, setVehicleModel] = useState(
    vehicles?.data?.[0]?.attributes?.prefilled
      ? vehicles?.data?.[0]?.attributes?.title
      : ''
  );

  const router = useRouter();

  const { getTrackingData } = useGoogleAdsTracking();

  const [isCompanyDropdownActive, setIsCompanyDropdownActive] = useState(false);
  const [isInquiryDropdownActive, setIsInquiryDropdownActive] = useState(false);
  const [
    isPreferredContactDropdownActive,
    setIsPreferredContactDropdownActive,
  ] = useState(false);
  const [isHearDropdownActive, setIsHearDropdownActive] = useState(false);
  const [isStateDropdownActive, setIsStateDropdownActive] = useState(false);
  const [isVehicleTypeDropdownActive, setIsVehicleTypeDropdownActive] =
    useState(false);
  const [isVehicleModelDropdownActive, setIsVehicleModelDropdownActive] =
    useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  function sanitizeInput(input) {
    return input.replace(/[&<>"'/\w\s]/g, function (char) {
      switch (char) {
        case '&':
          return '&amp;';
        case '<':
          return '&lt;';
        case '>':
          return '&gt;';
        case '"':
          return '&quot;';
        case "'":
          return '&#39;';
        case '/':
          return '&#x2F;';
        default:
          return char;
      }
    });
  }

  const validateFullname = (value) => {
    const fullNamePattern = /^[A-Z ]{3,}$/i;
    if (!value) {
      return 'Name is required';
    } else if (!fullNamePattern.test(value)) {
      return 'Please provide a valid name';
    } else {
      return '';
    }
  };

  const validateEmail = (value) => {
    const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!value) {
      return 'Email is required.';
    } else if (!emailPattern.test(value)) {
      return 'Invalid email address';
    } else {
      return '';
    }
  };

  const validatePhone = (value) => {
    const phonePattern = /^\D?(\d{3})\D?\D?(\d{3})\D?(\d{4,6})$/;
    if (value && !phonePattern.test(value)) {
      return 'Please enter a valid phone number';
    } else {
      return '';
    }
  };

  const validateMobile = (value) => {
    const mobilePattern = /^\D?(\d{3})\D?\D?(\d{3})\D?(\d{4,6})$/;
    if (!value) {
      return 'Mobile Number is required';
    } else if (!mobilePattern.test(value)) {
      return 'Please enter a valid mobile number';
    } else {
      return '';
    }
  };

  const validateState = (value) => {
    if (!value) {
      return 'State is required';
    } else {
      return '';
    }
  };

  const validateHear = (value: string): string =>
    value ? '' : 'Please tell us how you heard about us';

  const validateDates = () => {
    if (!fromDate) {
      return 'From Date is required';
    }
    if (!toDate) {
      return 'To Date is required';
    }
    if (new Date(fromDate) > new Date(toDate)) {
      return 'From Date must be before or equal to To Date';
    }
    return '';
  };

  const validateMessage = (value) => {
    if (!value) {
      return 'Message is required';
    } else {
      return '';
    }
  };

  const handleFieldChange = (field, value, validator, setter) => {
    setter(value);
    const errorMessage = validator ? validator(value) : '';
    setErrors({ ...errors, [field]: errorMessage });
  };

  const headers = {
    'Content-Type': 'application/json',
  };

  const handleSubmit = async () => {
    // e.preventDefault();

    const newErrors = {
      fullname: validateFullname(fullname),
      email: validateEmail(email),
      phone: validatePhone(phone),
      mobile: validateMobile(mobile),
      hear: validateHear(hear),
      state: validateState(state),
      dates: validateDates(),
      message: validateMessage(message),
    };

    setErrors(newErrors);

    const hasError = Object.values(newErrors).some((error) => error !== '');

    if (!hasError) {
      const sanitizedMessage = sanitizeInput(message);

      const trackingData = getTrackingData();

      const submitBtn = document.querySelector('.submitButton');
      submitBtn.classList.add('submiting');
      submitBtn.innerHTML = '';

      try {
        const token = await withTimeout(getRecaptchaToken(), 5000, '');

        const response = await fetch('/api/contact', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            token,
            data: {
              name: fullname,
              email: email,
              mobileNumber: mobile,
              phoneNumber: phone,
              company: company,
              inquiry: inquiry,
              preferredContact: preferredContact,
              hear: hear,
              state: state,
              message: sanitizedMessage,
              route: window.location.origin + router.asPath,
              date: Date.now(),
              mileage: mileage,
              driverNeeded: driverNeeded,
              fromDate: fromDate,
              toDate: toDate,
              vehicleType: vehicleType,
              vehicleModel: vehicleModel,
              domain: 'rentals',
              trackingData: trackingData,
            },
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to submit form');
        }

        // Handle success
        submitBtn.classList.remove('submiting');
        submitBtn.innerHTML = 'Sent!';
        submitBtn.classList.add('submitted');

        // Reset form fields
        setFullname('');
        setEmail('');
        setPhone('');
        setMobile('');
        setCompany('');
        setInquiry('');
        setPreferredContact('');
        setHear('');
        setState('');
        setMessage('');
        setFromDate('');
        setToDate('');
        setVehicleType('');
        setVehicleModel('');
        setMileage('');
        setDriverNeeded('');

        // Show success message to user
      } catch (error) {
        // console.error('Error:', error);
        // Handle error
        submitBtn.classList.remove('submiting');
        submitBtn.innerHTML = 'Error';
        submitBtn.classList.add('error');

        // Show error message to user
      }

      setTimeout(() => {
        submitBtn.innerHTML = 'Send message';
        submitBtn.classList.remove('submitted', 'error');
      }, 2000);
    }
  };

  return (
    <div className={`${styles.form}`}>
      <Script src={RECAPTCHA_SRC} strategy="afterInteractive" />

      <div
        className={`${styles.form_group} ${
          errors.fullname ? styles.error : ''
        }`}
      >
        <input
          type="text"
          id="fullname"
          value={fullname}
          onChange={(e) =>
            handleFieldChange(
              'fullname',
              e.target.value,
              validateFullname,
              setFullname
            )
          }
          placeholder="Full Name*"
          // required
          className={`${styles.form_input}`}
        />
        <small className={`${styles.form_input_error}`}>
          {errors.fullname}
        </small>
      </div>

      <div
        className={`${styles.form_group} ${errors.email ? styles.error : ''}`}
      >
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) =>
            handleFieldChange('email', e.target.value, validateEmail, setEmail)
          }
          placeholder="Email*"
          className={`${styles.form_input}`}
          // required
        />
        <small className={`${styles.form_input_error}`}>{errors.email}</small>
      </div>

      <div
        className={`${styles.form_group} ${errors.mobile ? styles.error : ''}`}
      >
        <input
          type="tel"
          id="mobile"
          value={mobile}
          onChange={(e) =>
            handleFieldChange(
              'mobile',
              e.target.value,
              validateMobile,
              setMobile
            )
          }
          placeholder="Mobile Number*"
          className={`${styles.form_input}`}
          // required
        />
        <small className={`${styles.form_input_error}`}>{errors.mobile}</small>
      </div>

      <div
        className={`${styles.form_group} ${errors.phone ? styles.error : ''}`}
      >
        <input
          type="tel"
          id="phone"
          value={phone}
          onChange={(e) =>
            handleFieldChange('phone', e.target.value, validatePhone, setPhone)
          }
          placeholder="Alternate Phone Number"
          className={`${styles.form_input}`}
        />
        <small className={`${styles.form_input_error}`}>{errors.phone}</small>
      </div>

      <div
        className={`${styles.form_group} ${errors.company ? styles.error : ''}`}
      >
        <Dropdown
          label="Customer Type"
          options={companyOptions}
          selectedOption={company}
          setSelectedOption={setCompany}
          isActive={isCompanyDropdownActive}
          setIsActive={setIsCompanyDropdownActive}
        />
        <small className={`${styles.form_input_error}`}>{errors.company}</small>
      </div>

      <div
        className={`${styles.form_group} ${errors.inquiry ? styles.error : ''}`}
      >
        <Dropdown
          label="You Are Inquiring About"
          options={inquiryOptions}
          selectedOption={inquiry}
          setSelectedOption={setInquiry}
          isActive={isInquiryDropdownActive}
          setIsActive={setIsInquiryDropdownActive}
        />
        <small className={`${styles.form_input_error}`}>{errors.inquiry}</small>
      </div>

      <div
        className={`${styles.form_group} ${
          errors.preferredContact ? styles.error : ''
        }`}
      >
        <Dropdown
          label="I Prefer To Be Contacted Via"
          options={preferredContactOptions}
          selectedOption={preferredContact}
          setSelectedOption={setPreferredContact}
          isActive={isPreferredContactDropdownActive}
          setIsActive={setIsPreferredContactDropdownActive}
        />
        <small className={`${styles.form_input_error}`}>
          {errors.preferredContact}
        </small>
      </div>

      <div
        className={`${styles.form_group} ${errors.hear ? styles.error : ''}`}
      >
        <Dropdown
          label="How Did You Hear About Us?*"
          options={hearOptions}
          selectedOption={hear}
          setSelectedOption={(value) =>
            handleFieldChange('hear', value, validateHear, setHear)
          }
          isActive={isHearDropdownActive}
          setIsActive={setIsHearDropdownActive}
        />
        <small className={`${styles.form_input_error}`}>{errors.hear}</small>
      </div>

      <div
        className={`${styles.form_group} ${errors.mileage ? styles.error : ''}`}
      >
        <input
          type="number"
          id="mileage"
          value={mileage}
          onChange={(e) =>
            handleFieldChange('mileage', e.target.value, null, setMileage)
          }
          placeholder="Mileage usage"
          className={`${styles.form_input}`}
        />
        <small className={`${styles.form_input_error}`}>{errors.mileage}</small>
      </div>

      <div
        className={`${styles.form_group} ${errors.state ? styles.error : ''}`}
      >
        <Dropdown
          label="Rental Location State*"
          options={stateOptions}
          selectedOption={state}
          setSelectedOption={setState}
          isActive={isStateDropdownActive}
          setIsActive={setIsStateDropdownActive}
        />
        <small className={styles.form_input_error}>{errors.state}</small>
      </div>

      <fieldset className={`${styles.form_group} ${styles.form_group_radio}`}>
        <legend>Driver Needed (Y/N)</legend>

        <div className={`${styles.form_group_radio_wrap}`}>
          <input
            type="radio"
            id="driverYes"
            name="driverNeeded"
            value="Yes"
            checked={driverNeeded === 'Yes'}
            onChange={(e) =>
              handleFieldChange(
                'driverNeeded',
                e.target.value,
                null,
                setDriverNeeded
              )
            }
          />
          <label htmlFor="driverYes">Yes</label>

          <input
            type="radio"
            id="driverNo"
            name="driverNeeded"
            value="No"
            checked={driverNeeded === 'No'}
            onChange={(e) =>
              handleFieldChange(
                'driverNeeded',
                e.target.value,
                null,
                setDriverNeeded
              )
            }
          />
          <label htmlFor="driverNo">No</label>
        </div>
      </fieldset>

      <div
        className={`${styles.form_group} ${errors.vehicleType ? styles.error : ''}`}
      >
        <Dropdown
          label="Vehicle Type"
          options={['SUVs', 'Sedans']}
          selectedOption={vehicleType}
          setSelectedOption={setVehicleType}
          isActive={isVehicleTypeDropdownActive}
          setIsActive={setIsVehicleTypeDropdownActive}
        />
        <small className={`${styles.form_input_error}`}>
          {errors.vehicleType}
        </small>
      </div>

      {vehicles?.data ? (
        <div
          className={`${styles.form_group} ${errors.vehicleModel ? styles.error : ''}`}
        >
          <Dropdown
            label="Vehicle Specific Make & Model"
            options={vehicles.data.map((vehicle) =>
              vehicle.attributes?.title?.replaceAll(/luxury/gi, '')
            )}
            selectedOption={vehicleModel}
            setSelectedOption={setVehicleModel}
            isActive={isVehicleModelDropdownActive}
            setIsActive={setIsVehicleModelDropdownActive}
          />
          <small className={`${styles.form_input_error}`}>
            {errors.vehicleModel}
          </small>
        </div>
      ) : null}

      <fieldset
        className={`${styles.form_group_date} ${styles.form_group_full} ${styles.form_group} ${errors.dates ? styles.error : ''}`}
      >
        <p className={`${styles.form_group_date_title}`}>Projected dates</p>
        <div className={`${styles.form_date_wrapper}`}>
          <div className={`${styles.form_group_date_wrap}`}>
            <label htmlFor="fromDate">From*</label>
            <input
              type="date"
              id="fromDate"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              required
              className={`${styles.form_input}`}
            />
          </div>
          <div className={`${styles.form_group_date_wrap}`}>
            <label htmlFor="toDate">To*</label>
            <input
              type="date"
              id="toDate"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              required
              className={`${styles.form_input}`}
            />
          </div>
        </div>

        <small className={`${styles.form_input_error}`}>{errors.dates}</small>
      </fieldset>

      <div
        className={`${styles.form_group} ${styles.form_group_full} ${
          errors.message ? styles.error : ''
        }`}
      >
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={7}
          placeholder="Message"
          className={`${styles.form_input} ${styles.form_textarea}`}
        />
        <small className={`${styles.form_input_error}`}>{errors.message}</small>
      </div>

      <div className={`${styles.form_submit} center`}>
        <Button
          button={true}
          onClick={handleSubmit}
          className={`${styles.form_submit_button} submitButton primary rounded`}
        >
          Send Message
        </Button>
      </div>
    </div>
  );
};

export default Form;
