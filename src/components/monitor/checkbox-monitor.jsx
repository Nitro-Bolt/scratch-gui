import React from 'react';
import PropTypes from 'prop-types';

import FancyCheckbox from '../tw-fancy-checkbox/checkbox.jsx';

import styles from './monitor.css';

const CheckboxMonitor = ({label, value, onCheckboxUpdate}) => (
    <div className={styles.defaultMonitor}>
        <div className={`${styles.row} ${styles.checkboxMonitorRow}`}>
            <div className={styles.label}>
                {label}
            </div>
            <FancyCheckbox
                checked={value}
                className={`${styles.checkboxMonitorControl} no-drag`}
                forceTheme="light"
                onChange={onCheckboxUpdate}
            />
        </div>
    </div>
);

CheckboxMonitor.propTypes = {
    label: PropTypes.string.isRequired,
    onCheckboxUpdate: PropTypes.func.isRequired,
    value: PropTypes.bool.isRequired
};

export default CheckboxMonitor;
