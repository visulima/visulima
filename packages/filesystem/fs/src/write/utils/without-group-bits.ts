/**
 * A mode that is safe for whichever group the file ends up in: the group gets the rights of
 * everybody else, not those of the group of the file that is replaced.
 */
/* eslint-disable no-bitwise */
const withoutGroupBits = (mode: number): number => (mode & 0o707) | ((mode & 0o007) << 3);
/* eslint-enable no-bitwise */

export default withoutGroupBits;
