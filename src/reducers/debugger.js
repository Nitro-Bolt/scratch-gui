const CLOSE_DEBUGGER = 'scratch-gui/debugger/CLOSE_DEBUGGER';
const OPEN_DEBUGGER = 'scratch-gui/debugger/OPEN_DEBUGGER';
const DRAG_DEBUGGER = 'scratch-gui/debugger/DRAG_DEBUGGER';
const START_DRAG = 'scratch-gui/debugger/START_DRAG';
const END_DRAG = 'scratch-gui/debugger/END_DRAG';
const SET_TAB = 'scratch-gui/debugger/SET_TAB';

const SET_PERFORMANCE_CHART = 'scratch-gui/debugger/SET_PERFORMANCE_CHART';

const PUSH_LOG = 'scratch-gui/debugger/PUSH_LOG';
const CLEAR_LOGS = 'scratch-gui/debugger/CLEAR_LOGS';

const SET_TIMERS = 'scratch-gui/debugger/SET_TIMERS';

const MAX_LOGS = 1000;

const initialState = {
    visible: false,
    dragging: false,
    logs: [],
    unreadLogs: 0,
    timers: {},
    performanceChart: 0,
    tab: 0,
    x: 0,
    y: 0,
};

const reducer = function (state, action) {
    if (typeof state === 'undefined') state = initialState;
    switch (action.type) {
    case OPEN_DEBUGGER:
        return Object.assign({}, state, {
            visible: true,
            unreadLogs: state.tab === 0 ? 0 : state.unreadLogs
        });
    case CLOSE_DEBUGGER:
        return Object.assign({}, state, {
            visible: false
        });
    case DRAG_DEBUGGER:
        return Object.assign({}, state, {
            x: action.x,
            y: action.y
        });
    case START_DRAG:
        return Object.assign({}, state, {
            dragging: true
        });
    case END_DRAG:
        return Object.assign({}, state, {
            dragging: false
        });
    case SET_TAB:
        return Object.assign({}, state, {
            tab: action.tabIndex,
            unreadLogs: action.tabIndex === 0 ? 0 : state.unreadLogs
        });
    case SET_PERFORMANCE_CHART:
        return Object.assign({}, state, {
            performanceChart: action.chartIndex
        });
    case PUSH_LOG: {
        const newLogs = [...state.logs, {
            type: action.logType,
            message: action.message,
            target: action.target,
            color: action.color,
            targetBlock: action.targetBlock
        }];
        if (newLogs.length > MAX_LOGS) {
            newLogs.shift();
        }
        return Object.assign({}, state, {
            logs: newLogs,
            unreadLogs: state.tab === 0 && state.visible ? 0 : state.unreadLogs + 1
        });
    }
    case CLEAR_LOGS:
        return Object.assign({}, state, {
            logs: [],
            unreadLogs: 0
        });
    case SET_TIMERS:
        return Object.assign({}, state, {
            timers: action.timers
        });
    default:
        return state;
    }
};

const openDebugger = function () {
    return {type: OPEN_DEBUGGER};
};

const closeDebugger = function () {
    return {type: CLOSE_DEBUGGER};
};

const dragDebugger = function (x, y) {
    return {type: DRAG_DEBUGGER, x, y};
}

const startDrag = function () {
    return {type: START_DRAG};
};

const endDrag = function () {
    return {type: END_DRAG};
};

const setTab = function (tabIndex) {
    return {type: SET_TAB, tabIndex}
};

const setPerformanceChart = function (chartIndex) {
    return {type: SET_PERFORMANCE_CHART, chartIndex};
};

const pushLog = function (logType, message, target, color, targetBlock) {
    return {type: PUSH_LOG, logType, message, target, color, targetBlock};
};

const clearLogs = function () {
    return {type: CLEAR_LOGS};
}

const setTimers = function (timers) {
    return {type: SET_TIMERS, timers};
}

export {
    reducer as default,
    initialState as debuggerInitialState,
    openDebugger,
    closeDebugger,
    dragDebugger,
    startDrag,
    endDrag,
    setTab,
    setPerformanceChart,
    pushLog,
    clearLogs,
    setTimers
};
