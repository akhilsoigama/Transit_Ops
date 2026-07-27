/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    newAccount: {
      store: typeof routes['auth.new_account.store']
    }
    users: {
      login: typeof routes['auth.users.login']
    }
  }
  profile: {
    profile: {
      show: typeof routes['profile.profile.show']
    }
    users: {
      logout: typeof routes['profile.users.logout']
    }
  }
  users: {
    users: {
      me: typeof routes['users.users.me']
      index: typeof routes['users.users.index']
      store: typeof routes['users.users.store']
      show: typeof routes['users.users.show']
      update: typeof routes['users.users.update']
      changePassword: typeof routes['users.users.change_password']
      setActive: typeof routes['users.users.set_active']
      destroy: typeof routes['users.users.destroy']
    }
  }
  permissions: {
    getAllPermissions: typeof routes['permissions.get_all_permissions']
    show: typeof routes['permissions.show']
  }
  trpcs: typeof routes['trpcs']
}
