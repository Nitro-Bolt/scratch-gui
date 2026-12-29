import PropTypes from 'prop-types';
import classNames from 'classnames';
import React from 'react';
import Box from '../box/box.jsx';
import styles from './blocks.css';

const BlocksComponent = props => {
    const {
        containerRef,
        dragOver,
        flyoutBlur,
        fastBlockRendering,
        ...componentProps
    } = props;
    return (
        <Box
            className={classNames(styles.blocks, {
                [styles.dragOver]: dragOver,
                [styles.hasFlyourBlur]: flyoutBlur > 0,
                [styles.fastRendering]: fastBlockRendering
            })}
            {...componentProps}
            style={{
                "--flyout-blur": `${flyoutBlur ?? 0}px`
            }}
            componentRef={containerRef}
        />
    );
};
BlocksComponent.propTypes = {
    containerRef: PropTypes.func,
    dragOver: PropTypes.bool,
    flyoutBlur: PropTypes.number,
    fastBlockRendering: PropTypes.bool
};
export default BlocksComponent;
