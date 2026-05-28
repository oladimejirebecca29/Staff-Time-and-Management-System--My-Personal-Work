/**
 * Calculates whether a worker is on time or late
 * @param {Date} time - The current timestamp of entry
 * @returns {String} - 'On-time' or 'Late' (Matches your controller's comment expectancies)
 */
const calculateStatus = (time) => {
    const entryTime = new Date(time);
    const hours = entryTime.getHours();
    
    // If they sign in at or after 9:00 AM, they are marked 'Late'
    if (hours >= 9) {
        return 'Late';
    }
    return 'On-time';
};

// Make sure it is exported exactly like this so your controller can see it!
module.exports = { calculateStatus };