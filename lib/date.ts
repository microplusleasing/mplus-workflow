export const getnextmonth = (date: string) => {
    if (date) {
        try {
            const [day, month, year] = date.split('/') // use with only format 'DD/MM/YYYY' string
            const dateObject = new Date()
            dateObject.setDate(parseInt(day))
            return dateObject
        } catch (e) {
            return null
        }
    } else {
        return null
    }
}

export const convertStringToDate = (date: string) => {
    if (date) {
        try {
            const [day, month, year] = date.split('/')
            const dateObject = new Date()
            dateObject.setDate(parseInt(day))
            dateObject.setMonth(parseInt(month) - 1)
            dateObject.setFullYear(parseInt((year)))
            dateObject.setMinutes(0)
            dateObject.setSeconds(0)
            dateObject.setMilliseconds(0)
            return dateObject

        } catch (e) {
            return null
        }
    } else {
        return null
    }
}

export const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('th-TH-u-ca-buddhist', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    })
}

export const formatHour = (date: Date | string) => {
    return new Date(date).toLocaleDateString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    })
}