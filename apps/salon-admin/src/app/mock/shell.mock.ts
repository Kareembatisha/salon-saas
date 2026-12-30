import { ShellData } from '../shared/session/shell-data';
import { MOCK_BRANCHES } from './branches.mock';
import { MOCK_SALON } from './session.mock';

export const MOCK_SHELL_DATA: ShellData = {
  salon: MOCK_SALON,
  branchDetails: Object.fromEntries(MOCK_BRANCHES.map(({ id, name: _name, ...details }) => [id, details])),
};
