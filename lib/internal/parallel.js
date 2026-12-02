import isArrayLike from './isArrayLike.js'
import wrapAsync from './wrapAsync.js'
import awaitify from './awaitify.js'

function copyResults(results) {
    return isArrayLike(results) ? results.slice() : Object.assign({}, results);
}

export default awaitify((eachfn, tasks, callback) => {
    var results = isArrayLike(tasks) ? [] : {};
    var settled = false;

    eachfn(tasks, (task, key, taskCb) => {
        wrapAsync(task)((err, ...result) => {
            if (err === false) {
                settled = true;
                taskCb(err);
                return;
            }
            if (err) {
                settled = true;
                taskCb(err);
                return;
            }
            if (!settled) {
                if (result.length < 2) {
                    [result] = result;
                }
                results[key] = result;
            }
            taskCb(err);
        });
    }, (err, running) => {
        settled = true;
        callback(err, err && running !== 0 ? copyResults(results) : results);
    });
}, 3)
