import React from 'react';
import PropTypes from 'prop-types';
import styles from './checkbox.css';
import classNames from 'classnames';

const FancyCheckbox = ({className, forceTheme, ...props}) => (
    <input
        {...props}
        type="checkbox"
        className={classNames(className, styles.checkbox, {
            [styles.forceLightTheme]: forceTheme === 'light',
            [styles.forceDarkTheme]: forceTheme === 'dark'
        })}
    />
);

FancyCheckbox.propTypes = {
    className: PropTypes.string,
    disabled: PropTypes.bool,
    forceTheme: PropTypes.oneOf(['light', 'dark'])
};

export default FancyCheckbox;
