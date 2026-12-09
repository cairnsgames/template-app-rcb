
import { Star, StarFill } from "react-bootstrap-icons";
import { StarsProps } from "./reviews.types";

const Stars = ({ number: rawNumber }: StarsProps) => {
    // MySQL returns avg() as a string
    const number = rawNumber === null || rawNumber === undefined ? undefined : Number(rawNumber);
    if (!number || number  < 0.4) { return (<span style={{"color":"purple"}}><Star /><Star /><Star /><Star /><Star /></span>) }
    if (number  < 1.4) { return (<span style={{"color":"purple"}}><StarFill /><Star /><Star /><Star /><Star /></span>)}
    if (number  < 2.4) { return (<span style={{"color":"purple"}}><StarFill /><StarFill /><Star /><Star /><Star /></span>)}
    if (number  < 3.4) { return (<span style={{"color":"purple"}}><StarFill /><StarFill /><StarFill /><Star /><Star /></span>)}
    if (number  < 4.4) { return (<span style={{"color":"purple"}}><StarFill /><StarFill /><StarFill /><StarFill /><Star /></span>)}
    return (<span style={{"color":"purple"}}><StarFill /><StarFill /><StarFill /><StarFill /><StarFill /></span>);
}

export default Stars;