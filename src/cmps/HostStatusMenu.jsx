import * as DropdownMenu from '@radix-ui/react-dropdown-menu'

export function HostStatusMenu({ order, isSavingStatus, onRequestDecision }) {
    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger
                className="host-status-menu trigger"
                type="button"
                aria-label={`Decision for ${order.stay.name}`}
                disabled={isSavingStatus}
            >
                Pending
            </DropdownMenu.Trigger>

            <DropdownMenu.Content
                className="host-status-menu content"
                align="start"
                sideOffset={4}
            >
                <DropdownMenu.Item
                    className="item"
                    onSelect={() => onRequestDecision(order, 'approved')}
                >
                    Approve
                </DropdownMenu.Item>

                <DropdownMenu.Item
                    className="item"
                    onSelect={() => onRequestDecision(order, 'declined')}
                >
                    Decline
                </DropdownMenu.Item>
            </DropdownMenu.Content>
        </DropdownMenu.Root>
    )
}
